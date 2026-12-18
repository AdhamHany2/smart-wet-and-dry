import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Box, Chip, Grid, Paper, Stack, Typography } from '@mui/material';
import { keyframes } from '@mui/system';
import { DESIGN_TOKENS } from '@/theme/theme';
import type { VirtualPinMap, WasteTelemetry } from '~features/smart-waste/types';
import type { DashboardStrings } from '~features/smart-waste/helpers/i18n';

const kpiEnter = keyframes`
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const sheenSweep = keyframes`
  0% { transform: translateX(-120%); }
  65%, 100% { transform: translateX(260%); }
`;

const sparkPing = keyframes`
  0% { transform: scale(1); opacity: 0.8; }
  100% { transform: scale(2.35); opacity: 0; }
`;

const waveScroll = keyframes`
  0% { transform: translateX(0); }
  100% { transform: translateX(-40px); }
`;

const axisTickBreath = keyframes`
  0%, 100% { transform: scaleY(0.8); opacity: 0.55; }
  50% { transform: scaleY(1.15); opacity: 1; }
`;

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

interface MiniSparklineProps {
  values: number[];
  stroke: string;
}

const MiniSparkline: React.FC<MiniSparklineProps> = ({ values, stroke }) => {
  const pts = useMemo(() => {
    const source = values.length >= 2 ? values.slice(-12) : [values[0] ?? 0, values[0] ?? 0];
    return source.map((v, idx) => {
      const x = 4 + (idx / (source.length - 1)) * 112;
      const y = 21 - (Math.max(0, Math.min(100, v)) / 100) * 16;
      return { x, y };
    });
  }, [values]);

  const polyStr = pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const last = pts[pts.length - 1];

  return (
    <Box
      sx={{
        mt: 0.75,
        height: 26,
        width: '100%',
        '& svg': { width: '100%', height: 26, display: 'block', overflow: 'visible' },
        '& .spark-ping': {
          transformBox: 'fill-box',
          transformOrigin: 'center',
        },
        '@media (prefers-reduced-motion: no-preference)': {
          '& .spark-ping': {
            animation: `${sparkPing} 2s ease-out infinite`,
          },
        },
      }}
    >
      <svg viewBox="0 0 120 26" aria-hidden="true">
        <line x1="2" y1="22" x2="118" y2="22" stroke={DESIGN_TOKENS.hairline} strokeWidth="1" />
        <polyline
          fill="none"
          stroke={stroke}
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={polyStr}
        />
        <circle cx={last.x} cy={last.y} r="2.8" fill={stroke} className="spark-ping" />
        <circle cx={last.x} cy={last.y} r="2.4" fill={stroke} />
      </svg>
    </Box>
  );
};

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

  const wetHistory = useMemo(() => telemetry.history.map((h) => h.wet), [telemetry.history]);
  const dryHistory = useMemo(() => telemetry.history.map((h) => h.dry), [telemetry.history]);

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
  const moistureWaveColor =
    telemetry.moisture >= 45 ? DESIGN_TOKENS.steelWet : DESIGN_TOKENS.stoneDry;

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
            '@media (prefers-reduced-motion: no-preference)': {
              animation: `${kpiEnter} 0.35s cubic-bezier(0.22, 1, 0.36, 1) both`,
              animationDelay: '0ms',
            },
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

          {/* Calibrated Fill Bar + Flow Sweep Sheen */}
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
                position: 'relative',
                overflow: 'hidden',
                width: `${telemetry.wetFill}%`,
                height: '100%',
                bgcolor: telemetry.wetFill >= alertThreshold ? DESIGN_TOKENS.brickAlert : DESIGN_TOKENS.steelWet,
                transition: 'width 0.55s cubic-bezier(0.22, 1, 0.36, 1)',
                '&::after': {
                  content: '""',
                  position: 'absolute',
                  inset: 0,
                  width: '45%',
                  background: 'linear-gradient(90deg, transparent, rgba(241, 243, 245, 0.32), transparent)',
                  '@media (prefers-reduced-motion: no-preference)': {
                    animation: `${sheenSweep} 2.8s ease-in-out infinite`,
                  },
                },
              }}
            />
          </Box>

          <Typography variant="caption" color="text.secondary" sx={{ fontFamily: DESIGN_TOKENS.monoFont }}>
            {strings.depthRemaining}: {calcClearanceCm(telemetry.wetFill)} cm
          </Typography>
          <MiniSparkline values={wetHistory} stroke={DESIGN_TOKENS.steelWet} />
        </Grid>

        {/* Cell 2: Dry Compartment (V1) */}
        <Grid
          size={{ xs: 12, sm: 6, lg: 3 }}
          sx={{
            p: 2.25,
            borderBottom: { xs: `1px solid ${DESIGN_TOKENS.hairline}`, lg: 'none' },
            borderInlineEnd: { lg: `1px solid ${DESIGN_TOKENS.hairline}` },
            '@media (prefers-reduced-motion: no-preference)': {
              animation: `${kpiEnter} 0.35s cubic-bezier(0.22, 1, 0.36, 1) both`,
              animationDelay: '65ms',
            },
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
                position: 'relative',
                overflow: 'hidden',
                width: `${telemetry.dryFill}%`,
                height: '100%',
                bgcolor: telemetry.dryFill >= alertThreshold ? DESIGN_TOKENS.brickAlert : DESIGN_TOKENS.stoneDry,
                transition: 'width 0.55s cubic-bezier(0.22, 1, 0.36, 1)',
                '&::after': {
                  content: '""',
                  position: 'absolute',
                  inset: 0,
                  width: '45%',
                  background: 'linear-gradient(90deg, transparent, rgba(241, 243, 245, 0.32), transparent)',
                  '@media (prefers-reduced-motion: no-preference)': {
                    animation: `${sheenSweep} 2.8s ease-in-out infinite`,
                    animationDelay: '0.6s',
                  },
                },
              }}
            />
          </Box>

          <Typography variant="caption" color="text.secondary" sx={{ fontFamily: DESIGN_TOKENS.monoFont }}>
            {strings.depthRemaining}: {calcClearanceCm(telemetry.dryFill)} cm
          </Typography>
          <MiniSparkline values={dryHistory} stroke={DESIGN_TOKENS.stoneDry} />
        </Grid>

        {/* Cell 3: Moisture Probe (V2 / V3) */}
        <Grid
          size={{ xs: 12, sm: 6, lg: 3 }}
          sx={{
            p: 2.25,
            borderBottom: { xs: `1px solid ${DESIGN_TOKENS.hairline}`, sm: 'none' },
            borderInlineEnd: { sm: `1px solid ${DESIGN_TOKENS.hairline}` },
            '@media (prefers-reduced-motion: no-preference)': {
              animation: `${kpiEnter} 0.35s cubic-bezier(0.22, 1, 0.36, 1) both`,
              animationDelay: '130ms',
            },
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
                position: 'relative',
                overflow: 'hidden',
                width: `${telemetry.moisture}%`,
                height: '100%',
                bgcolor: moistureWaveColor,
                transition: 'width 0.5s ease',
                '&::after': {
                  content: '""',
                  position: 'absolute',
                  inset: 0,
                  width: '45%',
                  background: 'linear-gradient(90deg, transparent, rgba(241, 243, 245, 0.28), transparent)',
                  '@media (prefers-reduced-motion: no-preference)': {
                    animation: `${sheenSweep} 2.8s ease-in-out infinite`,
                    animationDelay: '1.1s',
                  },
                },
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

          {/* Animated Conductivity Waveform SVG */}
          <Box
            sx={{
              mt: 0.75,
              height: 26,
              overflow: 'hidden',
              '& svg': { width: '100%', height: 26, display: 'block' },
              '@media (prefers-reduced-motion: no-preference)': {
                '& .moisture-wave-track': {
                  animation: `${waveScroll} 2.4s linear infinite`,
                },
              },
            }}
          >
            <svg viewBox="0 0 120 26" aria-hidden="true">
              <line x1="0" y1="13" x2="120" y2="13" stroke={DESIGN_TOKENS.hairline} strokeWidth="0.8" strokeDasharray="3 3" />
              <g className="moisture-wave-track">
                <path
                  d="M 0 13 Q 10 4, 20 13 T 40 13 T 60 13 T 80 13 T 100 13 T 120 13 T 140 13 T 160 13"
                  fill="none"
                  stroke={moistureWaveColor}
                  strokeWidth="1.5"
                  opacity="0.85"
                />
              </g>
            </svg>
          </Box>
        </Grid>

        {/* Cell 4: Split-Axis Sort Ledger (V7 / V8) */}
        <Grid
          size={{ xs: 12, sm: 6, lg: 3 }}
          sx={{
            p: 2.25,
            '@media (prefers-reduced-motion: no-preference)': {
              animation: `${kpiEnter} 0.35s cubic-bezier(0.22, 1, 0.36, 1) both`,
              animationDelay: '195ms',
            },
          }}
        >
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
                position: 'relative',
                overflow: 'hidden',
                width: `${wetRatio}%`,
                bgcolor: DESIGN_TOKENS.steelWet,
                transition: 'width 0.45s ease',
                '&::after': {
                  content: '""',
                  position: 'absolute',
                  inset: 0,
                  width: '55%',
                  background: 'linear-gradient(90deg, transparent, rgba(241, 243, 245, 0.25), transparent)',
                  '@media (prefers-reduced-motion: no-preference)': {
                    animation: `${sheenSweep} 3.1s ease-in-out infinite`,
                    animationDelay: '1.5s',
                  },
                },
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

          {/* Animated Split-Axis Balance Ticks SVG */}
          <Box
            sx={{
              mt: 0.75,
              height: 26,
              '& svg': { width: '100%', height: 26, display: 'block' },
              '& .tick-bar': {
                transformBox: 'fill-box',
                transformOrigin: 'bottom center',
              },
              '@media (prefers-reduced-motion: no-preference)': {
                '& .tick-bar': {
                  animation: `${axisTickBreath} 2s ease-in-out infinite`,
                },
              },
            }}
          >
            <svg viewBox="0 0 120 26" aria-hidden="true">
              <line x1="2" y1="22" x2="118" y2="22" stroke={DESIGN_TOKENS.hairline} strokeWidth="1" />
              {[12, 26, 40, 54, 66, 80, 94, 108].map((xPos, idx) => {
                const isWetSide = (xPos / 120) * 100 <= wetRatio;
                return (
                  <rect
                    key={xPos}
                    x={xPos}
                    y={10 + (idx % 2) * 3}
                    width="3"
                    height={12 - (idx % 2) * 3}
                    rx="1"
                    fill={isWetSide ? DESIGN_TOKENS.steelWet : DESIGN_TOKENS.stoneDry}
                    className="tick-bar"
                    style={{ animationDelay: `${idx * 120}ms` }}
                  />
                );
              })}
              <line
                x1={(wetRatio / 100) * 116 + 2}
                y1="4"
                x2={(wetRatio / 100) * 116 + 2}
                y2="24"
                stroke={DESIGN_TOKENS.verdigris}
                strokeWidth="1.8"
              />
            </svg>
          </Box>
        </Grid>
      </Grid>
    </Paper>
  );
};

export default KpiMetricGrid;
