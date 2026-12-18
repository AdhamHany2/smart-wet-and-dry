import React, { useEffect, useRef, useState } from 'react';
import { Box, Chip, Grid, Paper, Stack, Typography } from '@mui/material';
import { DESIGN_TOKENS } from '@/theme/theme';
import type { VirtualPinMap, WasteTelemetry } from '~features/smart-waste/types';
import type { DashboardStrings } from '~features/smart-waste/helpers/i18n';

function useAnimatedValue(target: number, decimals = 0, duration = 420): string {
  const [display, setDisplay] = useState<number>(target);
  const currentRef = useRef<number>(target);

  useEffect(() => {
    const from = currentRef.current;
    if (from === target) return;

    let frameId = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const next = from + (target - from) * eased;
      currentRef.current = next;
      setDisplay(next);
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [target, duration]);

  return display.toFixed(decimals);
}

interface KpiMetricGridProps {
  telemetry: WasteTelemetry;
  pins: VirtualPinMap;
  alertThreshold: number;
  strings: DashboardStrings;
}

const BIN_HEIGHT_CM = 35.0;
const BIN_FULL_CM = 5.0;

export const KpiMetricGrid: React.FC<KpiMetricGridProps> = ({
  telemetry,
  pins,
  alertThreshold,
  strings,
}) => {
  const wetFillText = useAnimatedValue(telemetry.wetFill, 1);
  const dryFillText = useAnimatedValue(telemetry.dryFill, 1);
  const moistureText = useAnimatedValue(telemetry.moisture, 1);
  const wetCountText = useAnimatedValue(telemetry.wetCount, 0);
  const dryCountText = useAnimatedValue(telemetry.dryCount, 0);
  const totalCount = telemetry.wetCount + telemetry.dryCount;
  const totalText = useAnimatedValue(totalCount, 0);

  const calcClearanceCm = (pct: number): string => {
    const cm = BIN_HEIGHT_CM - (pct / 100) * (BIN_HEIGHT_CM - BIN_FULL_CM);
    return Math.max(0, cm).toFixed(1);
  };

  const getStatusMeta = (pct: number) => {
    if (pct >= alertThreshold) {
      return { label: strings.statusFull, color: DESIGN_TOKENS.brickAlert };
    }
    if (pct >= Math.max(50, alertThreshold - 15)) {
      return { label: strings.statusNearFull, color: DESIGN_TOKENS.ochreWarn };
    }
    return { label: strings.statusNormal, color: DESIGN_TOKENS.verdigris };
  };

  const wetMeta = getStatusMeta(telemetry.wetFill);
  const dryMeta = getStatusMeta(telemetry.dryFill);

  const lastLower = telemetry.lastType.toLowerCase();
  const detectMeta = lastLower.includes('wet')
    ? { label: strings.badgeWet, color: DESIGN_TOKENS.steelWet }
    : lastLower.includes('dry')
      ? { label: strings.badgeDry, color: DESIGN_TOKENS.stoneDry }
      : { label: strings.badgeIdle, color: DESIGN_TOKENS.ash };

  const wetRatio = totalCount > 0 ? (telemetry.wetCount / totalCount) * 100 : 50;

  return (
    <Paper sx={{ overflow: 'hidden' }}>
      <Grid container>
        {/* Cell 1: Wet Compartment (V0) */}
        <Grid
          size={{ xs: 12, sm: 6, lg: 3 }}
          sx={{
            p: 2.25,
            borderBottom: { xs: `1px solid ${DESIGN_TOKENS.hairline}`, lg: 'none' },
            borderInlineEnd: { sm: `1px solid ${DESIGN_TOKENS.hairline}` },
          }}
        >
          <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
            <Typography variant="body2" fontWeight={700} color="text.secondary">
              {strings.wetBinTitle}
            </Typography>
            <Typography
              variant="caption"
              sx={{
                fontFamily: DESIGN_TOKENS.monoFont,
                color: DESIGN_TOKENS.verdigris,
                bgcolor: DESIGN_TOKENS.recessed,
                border: `1px solid ${DESIGN_TOKENS.hairline}`,
                px: 0.9,
                py: 0.2,
                borderRadius: 1,
              }}
            >
              {pins.wetFill}
            </Typography>
          </Stack>

          <Stack direction="row" alignItems="baseline" justifyContent="space-between" mb={1.25}>
            <Typography
              variant="h4"
              sx={{ fontFamily: DESIGN_TOKENS.monoFont, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}
            >
              {wetFillText}%
            </Typography>
            <Typography
              variant="caption"
              sx={{ fontFamily: DESIGN_TOKENS.monoFont, color: wetMeta.color, fontWeight: 700 }}
            >
              {wetMeta.label}
            </Typography>
          </Stack>

          {/* Calibrated Fill Bar */}
          <Box
            sx={{
              position: 'relative',
              height: 8,
              bgcolor: DESIGN_TOKENS.recessed,
              border: `1px solid ${DESIGN_TOKENS.hairline}`,
              borderRadius: 1,
              overflow: 'hidden',
              mb: 1,
            }}
          >
            <Box
              sx={{
                width: `${telemetry.wetFill}%`,
                height: '100%',
                bgcolor: telemetry.wetFill >= alertThreshold ? DESIGN_TOKENS.brickAlert : DESIGN_TOKENS.steelWet,
                transition: 'width 0.55s cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            />
          </Box>

          <Typography variant="caption" color="text.secondary" sx={{ fontFamily: DESIGN_TOKENS.monoFont }}>
            {strings.depthRemaining}: {calcClearanceCm(telemetry.wetFill)} cm
          </Typography>
        </Grid>

        {/* Cell 2: Dry Compartment (V1) */}
        <Grid
          size={{ xs: 12, sm: 6, lg: 3 }}
          sx={{
            p: 2.25,
            borderBottom: { xs: `1px solid ${DESIGN_TOKENS.hairline}`, lg: 'none' },
            borderInlineEnd: { lg: `1px solid ${DESIGN_TOKENS.hairline}` },
          }}
        >
          <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
            <Typography variant="body2" fontWeight={700} color="text.secondary">
              {strings.dryBinTitle}
            </Typography>
            <Typography
              variant="caption"
              sx={{
                fontFamily: DESIGN_TOKENS.monoFont,
                color: DESIGN_TOKENS.verdigris,
                bgcolor: DESIGN_TOKENS.recessed,
                border: `1px solid ${DESIGN_TOKENS.hairline}`,
                px: 0.9,
                py: 0.2,
                borderRadius: 1,
              }}
            >
              {pins.dryFill}
            </Typography>
          </Stack>

          <Stack direction="row" alignItems="baseline" justifyContent="space-between" mb={1.25}>
            <Typography
              variant="h4"
              sx={{ fontFamily: DESIGN_TOKENS.monoFont, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}
            >
              {dryFillText}%
            </Typography>
            <Typography
              variant="caption"
              sx={{ fontFamily: DESIGN_TOKENS.monoFont, color: dryMeta.color, fontWeight: 700 }}
            >
              {dryMeta.label}
            </Typography>
          </Stack>

          <Box
            sx={{
              position: 'relative',
              height: 8,
              bgcolor: DESIGN_TOKENS.recessed,
              border: `1px solid ${DESIGN_TOKENS.hairline}`,
              borderRadius: 1,
              overflow: 'hidden',
              mb: 1,
            }}
          >
            <Box
              sx={{
                width: `${telemetry.dryFill}%`,
                height: '100%',
                bgcolor: telemetry.dryFill >= alertThreshold ? DESIGN_TOKENS.brickAlert : DESIGN_TOKENS.stoneDry,
                transition: 'width 0.55s cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            />
          </Box>

          <Typography variant="caption" color="text.secondary" sx={{ fontFamily: DESIGN_TOKENS.monoFont }}>
            {strings.depthRemaining}: {calcClearanceCm(telemetry.dryFill)} cm
          </Typography>
        </Grid>

        {/* Cell 3: Moisture Probe (V2 / V3) */}
        <Grid
          size={{ xs: 12, sm: 6, lg: 3 }}
          sx={{
            p: 2.25,
            borderBottom: { xs: `1px solid ${DESIGN_TOKENS.hairline}`, sm: 'none' },
            borderInlineEnd: { sm: `1px solid ${DESIGN_TOKENS.hairline}` },
          }}
        >
          <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
            <Typography variant="body2" fontWeight={700} color="text.secondary">
              {strings.moistureTitle}
            </Typography>
            <Typography
              variant="caption"
              sx={{
                fontFamily: DESIGN_TOKENS.monoFont,
                color: DESIGN_TOKENS.verdigris,
                bgcolor: DESIGN_TOKENS.recessed,
                border: `1px solid ${DESIGN_TOKENS.hairline}`,
                px: 0.9,
                py: 0.2,
                borderRadius: 1,
              }}
            >
              {pins.moisture}/{pins.lastType}
            </Typography>
          </Stack>

          <Stack direction="row" alignItems="center" justifyContent="space-between" mb={1.25}>
            <Typography
              variant="h4"
              sx={{ fontFamily: DESIGN_TOKENS.monoFont, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}
            >
              {moistureText}%
            </Typography>
            <Chip
              label={detectMeta.label}
              size="small"
              variant="outlined"
              sx={{
                borderColor: detectMeta.color,
                color: detectMeta.color,
                bgcolor: DESIGN_TOKENS.recessed,
              }}
            />
          </Stack>

          {/* Threshold calibrated bar (45% divider tick) */}
          <Box
            sx={{
              position: 'relative',
              height: 8,
              bgcolor: DESIGN_TOKENS.recessed,
              border: `1px solid ${DESIGN_TOKENS.hairline}`,
              borderRadius: 1,
              mb: 1,
            }}
          >
            <Box
              sx={{
                width: `${telemetry.moisture}%`,
                height: '100%',
                bgcolor: telemetry.moisture >= 45 ? DESIGN_TOKENS.steelWet : DESIGN_TOKENS.stoneDry,
                transition: 'width 0.5s ease',
              }}
            />
            <Box
              sx={{
                position: 'absolute',
                left: '45%',
                top: -3,
                bottom: -3,
                width: '2px',
                bgcolor: DESIGN_TOKENS.verdigris,
              }}
            />
          </Box>

          <Typography variant="caption" color="text.secondary">
            {strings.moistureHint}
          </Typography>
        </Grid>

        {/* Cell 4: Split-Axis Sort Ledger (V7 / V8) */}
        <Grid size={{ xs: 12, sm: 6, lg: 3 }} sx={{ p: 2.25 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
            <Typography variant="body2" fontWeight={700} color="text.secondary">
              {strings.totalSortedTitle}
            </Typography>
            <Typography
              variant="caption"
              sx={{
                fontFamily: DESIGN_TOKENS.monoFont,
                color: DESIGN_TOKENS.verdigris,
                bgcolor: DESIGN_TOKENS.recessed,
                border: `1px solid ${DESIGN_TOKENS.hairline}`,
                px: 0.9,
                py: 0.2,
                borderRadius: 1,
              }}
            >
              {pins.wetCount}/{pins.dryCount}
            </Typography>
          </Stack>

          <Stack direction="row" alignItems="baseline" justifyContent="space-between" mb={1.25}>
            <Typography
              variant="h4"
              sx={{ fontFamily: DESIGN_TOKENS.monoFont, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}
            >
              {totalText}
            </Typography>
            <Typography variant="caption" sx={{ fontFamily: DESIGN_TOKENS.monoFont, color: DESIGN_TOKENS.ash }}>
              {strings.wetShort} {wetCountText} / {strings.dryShort} {dryCountText}
            </Typography>
          </Stack>

          {/* Signature Split-Axis Ratio Bar */}
          <Box
            sx={{
              display: 'flex',
              height: 8,
              borderRadius: 1,
              overflow: 'hidden',
              bgcolor: DESIGN_TOKENS.recessed,
              border: `1px solid ${DESIGN_TOKENS.hairline}`,
              mb: 1,
            }}
          >
            <Box
              sx={{
                width: `${wetRatio}%`,
                bgcolor: DESIGN_TOKENS.steelWet,
                transition: 'width 0.45s ease',
              }}
            />
            <Box
              sx={{
                width: `${100 - wetRatio}%`,
                bgcolor: DESIGN_TOKENS.stoneDry,
                transition: 'width 0.45s ease',
              }}
            />
          </Box>

          <Typography variant="caption" color="text.secondary" sx={{ fontFamily: DESIGN_TOKENS.monoFont }}>
            WET {Math.round(wetRatio)}% : DRY {Math.round(100 - wetRatio)}%
          </Typography>
        </Grid>
      </Grid>
    </Paper>
  );
};

export default KpiMetricGrid;
