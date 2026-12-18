import React from 'react';
import { Box, Button, Divider, Grid, Paper, Stack, Typography } from '@mui/material';
import WaterDropIcon from '@mui/icons-material/WaterDrop';
import Inventory2Icon from '@mui/icons-material/Inventory2';
import DeleteSweepIcon from '@mui/icons-material/DeleteSweep';
import { DESIGN_TOKENS } from '@/theme/theme';
import TelemetryChart from '~features/smart-waste/components/TelemetryChart';
import type { ConnectionMode, WasteTelemetry } from '~features/smart-waste/types';
import type { DashboardStrings } from '~features/smart-waste/helpers/i18n';

interface AnalyticsPageProps {
  telemetry: WasteTelemetry;
  alertThreshold: number;
  connectionMode: ConnectionMode;
  strings: DashboardStrings;
  onSimDrop: (type: 'wet' | 'dry') => void;
  onSimEmpty: () => void;
}

export const AnalyticsPage: React.FC<AnalyticsPageProps> = ({
  telemetry,
  alertThreshold,
  connectionMode,
  strings,
  onSimDrop,
  onSimEmpty,
}) => {
  const total = telemetry.wetCount + telemetry.dryCount;
  const wetShare = total > 0 ? Math.round((telemetry.wetCount / total) * 100) : 50;
  const dryShare = 100 - wetShare;

  const calcClearanceCm = (pct: number): string => {
    const cm = 35.0 - (pct / 100) * 30.0;
    return Math.max(0, cm).toFixed(1);
  };

  return (
    <Grid container spacing={2.25} alignItems="flex-start">
      <Grid size={{ xs: 12, lg: 8 }}>
        <TelemetryChart
          history={telemetry.history}
          alertThreshold={alertThreshold}
          strings={strings}
          height={340}
        />
      </Grid>

      <Grid size={{ xs: 12, lg: 4 }}>
        <Paper sx={{ p: 2.5, display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Box>
            <Typography variant="h6" fontSize="1.05rem">
              {strings.analyticsSummaryTitle}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {strings.analyticsSummarySub}
            </Typography>
          </Box>

          <Divider />

          <Stack spacing={1.75}>
            <Box>
              <Stack direction="row" justifyContent="space-between" mb={0.75}>
                <Typography variant="body2" color="text.secondary">
                  {strings.wetShareLabel}
                </Typography>
                <Typography variant="body2" sx={{ fontFamily: DESIGN_TOKENS.monoFont, fontWeight: 700 }}>
                  {wetShare}% ({telemetry.wetCount})
                </Typography>
              </Stack>
              <Box
                sx={{
                  height: 8,
                  bgcolor: DESIGN_TOKENS.recessed,
                  border: `1px solid ${DESIGN_TOKENS.hairline}`,
                  borderRadius: 1,
                  overflow: 'hidden',
                }}
              >
                <Box sx={{ width: `${wetShare}%`, height: '100%', bgcolor: DESIGN_TOKENS.steelWet, transition: 'width 0.45s ease' }} />
              </Box>
            </Box>

            <Box>
              <Stack direction="row" justifyContent="space-between" mb={0.75}>
                <Typography variant="body2" color="text.secondary">
                  {strings.dryShareLabel}
                </Typography>
                <Typography variant="body2" sx={{ fontFamily: DESIGN_TOKENS.monoFont, fontWeight: 700 }}>
                  {dryShare}% ({telemetry.dryCount})
                </Typography>
              </Stack>
              <Box
                sx={{
                  height: 8,
                  bgcolor: DESIGN_TOKENS.recessed,
                  border: `1px solid ${DESIGN_TOKENS.hairline}`,
                  borderRadius: 1,
                  overflow: 'hidden',
                }}
              >
                <Box sx={{ width: `${dryShare}%`, height: '100%', bgcolor: DESIGN_TOKENS.stoneDry, transition: 'width 0.45s ease' }} />
              </Box>
            </Box>

            <Divider />

            <Stack spacing={1} sx={{ fontFamily: DESIGN_TOKENS.monoFont }}>
              <Stack direction="row" justifyContent="space-between">
                <Typography variant="caption" color="text.secondary">
                  {strings.wetBinTitle} ({strings.depthRemaining})
                </Typography>
                <Typography variant="caption" fontWeight={700}>
                  {calcClearanceCm(telemetry.wetFill)} cm
                </Typography>
              </Stack>
              <Stack direction="row" justifyContent="space-between">
                <Typography variant="caption" color="text.secondary">
                  {strings.dryBinTitle} ({strings.depthRemaining})
                </Typography>
                <Typography variant="caption" fontWeight={700}>
                  {calcClearanceCm(telemetry.dryFill)} cm
                </Typography>
              </Stack>
              <Stack direction="row" justifyContent="space-between">
                <Typography variant="caption" color="text.secondary">
                  {strings.moistureTitle}
                </Typography>
                <Typography variant="caption" fontWeight={700}>
                  {telemetry.moisture.toFixed(1)}%
                </Typography>
              </Stack>
            </Stack>
          </Stack>

          {connectionMode === 'demo' && (
            <>
              <Divider />
              <Stack direction="row" flexWrap="wrap" gap={1}>
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<WaterDropIcon />}
                  onClick={() => onSimDrop('wet')}
                  sx={{ borderColor: DESIGN_TOKENS.hairline, color: DESIGN_TOKENS.steelWet }}
                >
                  {strings.simWet}
                </Button>
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<Inventory2Icon />}
                  onClick={() => onSimDrop('dry')}
                  sx={{ borderColor: DESIGN_TOKENS.hairline, color: DESIGN_TOKENS.stoneDry }}
                >
                  {strings.simDry}
                </Button>
                <Button
                  size="small"
                  variant="outlined"
                  color="inherit"
                  startIcon={<DeleteSweepIcon />}
                  onClick={onSimEmpty}
                  sx={{ borderColor: DESIGN_TOKENS.hairline }}
                >
                  {strings.simEmpty}
                </Button>
              </Stack>
            </>
          )}
        </Paper>
      </Grid>
    </Grid>
  );
};

export default AnalyticsPage;
