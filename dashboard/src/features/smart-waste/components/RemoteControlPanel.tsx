import React from 'react';
import {
  Box,
  Button,
  Divider,
  FormControlLabel,
  Grid,
  Paper,
  Stack,
  Switch,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material';
import PowerSettingsNewIcon from '@mui/icons-material/PowerSettingsNew';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import TuneIcon from '@mui/icons-material/Tune';
import WaterDropIcon from '@mui/icons-material/WaterDrop';
import BalanceIcon from '@mui/icons-material/Balance';
import Inventory2Icon from '@mui/icons-material/Inventory2';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import DeleteSweepIcon from '@mui/icons-material/DeleteSweep';
import ScienceIcon from '@mui/icons-material/Science';
import { DESIGN_TOKENS } from '@/theme/theme';
import DigitalTwinBin from '~features/smart-waste/components/DigitalTwinBin';
import type {
  ConnectionMode,
  OperatingMode,
  ServoPosition,
  VirtualPinMap,
  WasteTelemetry,
} from '~features/smart-waste/types';
import type { DashboardStrings } from '~features/smart-waste/helpers/i18n';

interface RemoteControlPanelProps {
  telemetry: WasteTelemetry;
  pins: VirtualPinMap;
  connectionMode: ConnectionMode;
  alertThreshold: number;
  autoSim: boolean;
  strings: DashboardStrings;
  onTogglePower: () => void;
  onChangeMode: (mode: OperatingMode) => void;
  onChangeServo: (pos: ServoPosition) => void;
  onResetCounters: () => void;
  onSimDrop: (type: 'wet' | 'dry') => void;
  onSimEmpty: () => void;
  onToggleAutoSim: (checked: boolean) => void;
}

export const RemoteControlPanel: React.FC<RemoteControlPanelProps> = ({
  telemetry,
  pins,
  connectionMode,
  alertThreshold,
  autoSim,
  strings,
  onTogglePower,
  onChangeMode,
  onChangeServo,
  onResetCounters,
  onSimDrop,
  onSimEmpty,
  onToggleAutoSim,
}) => {
  const isPowerOn = telemetry.systemActive === 1;

  return (
    <Paper sx={{ p: 2.5, display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" gap={1.5} flexWrap="wrap">
        <Box>
          <Typography variant="h6" fontSize="1.05rem">
            {strings.controlPanelTitle}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {strings.controlPanelSub}
          </Typography>
        </Box>

        <Button
          variant={isPowerOn ? 'contained' : 'outlined'}
          color={isPowerOn ? 'primary' : 'error'}
          startIcon={<PowerSettingsNewIcon />}
          onClick={onTogglePower}
        >
          {isPowerOn ? strings.systemOn : strings.systemOff}
        </Button>
      </Stack>

      {/* Operating Mode (V4) */}
      <Box>
        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
          <Typography variant="body2" fontWeight={700}>
            {strings.operatingMode}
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
            {pins.mode}
          </Typography>
        </Stack>

        <ToggleButtonGroup
          fullWidth
          exclusive
          value={telemetry.mode}
          onChange={(_e, val: OperatingMode | null) => {
            if (val !== null) onChangeMode(val);
          }}
          sx={{
            bgcolor: DESIGN_TOKENS.recessed,
            p: 0.4,
            borderRadius: 1.5,
            border: `1px solid ${DESIGN_TOKENS.hairline}`,
            gap: 0.5,
            '& .MuiToggleButton-root': {
              border: 'none',
              borderRadius: 1,
              gap: 1,
              color: 'text.secondary',
              '&.Mui-selected': {
                bgcolor: 'primary.main',
                color: 'primary.contrastText',
                '&:hover': { bgcolor: 'primary.light' },
              },
            },
          }}
        >
          <ToggleButton value={0}>
            <SmartToyIcon fontSize="small" />
            {strings.autoMode}
          </ToggleButton>
          <ToggleButton value={1}>
            <TuneIcon fontSize="small" />
            {strings.manualMode}
          </ToggleButton>
        </ToggleButtonGroup>
      </Box>

      {/* Calibrated Hardware Twin */}
      <DigitalTwinBin telemetry={telemetry} alertThreshold={alertThreshold} />

      {/* Manual Servo Control (V5) */}
      <Box>
        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
          <Typography variant="body2" fontWeight={700}>
            {strings.servoControl}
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
            {pins.servoPos}
          </Typography>
        </Stack>

        <Grid container spacing={1}>
          <Grid size={{ xs: 12, sm: 4 }}>
            <Button
              fullWidth
              variant={telemetry.servoPos === 1 ? 'contained' : 'outlined'}
              color={telemetry.servoPos === 1 ? 'primary' : 'inherit'}
              startIcon={<WaterDropIcon />}
              onClick={() => onChangeServo(1)}
              sx={{
                fontFamily: DESIGN_TOKENS.monoFont,
                borderColor: DESIGN_TOKENS.hairline,
              }}
            >
              {strings.servoWet}
            </Button>
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <Button
              fullWidth
              variant={telemetry.servoPos === 0 ? 'contained' : 'outlined'}
              color={telemetry.servoPos === 0 ? 'primary' : 'inherit'}
              startIcon={<BalanceIcon />}
              onClick={() => onChangeServo(0)}
              sx={{
                fontFamily: DESIGN_TOKENS.monoFont,
                borderColor: DESIGN_TOKENS.hairline,
              }}
            >
              {strings.servoNeutral}
            </Button>
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <Button
              fullWidth
              variant={telemetry.servoPos === 2 ? 'contained' : 'outlined'}
              color={telemetry.servoPos === 2 ? 'primary' : 'inherit'}
              startIcon={<Inventory2Icon />}
              onClick={() => onChangeServo(2)}
              sx={{
                fontFamily: DESIGN_TOKENS.monoFont,
                borderColor: DESIGN_TOKENS.hairline,
              }}
            >
              {strings.servoDry}
            </Button>
          </Grid>
        </Grid>
      </Box>

      {/* Reset Counters (V9) */}
      <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
        <Button
          variant="outlined"
          color="error"
          startIcon={<RestartAltIcon />}
          onClick={onResetCounters}
        >
          {strings.resetCounters}
        </Button>
      </Box>

      {/* Clean Hairline-Separated Demo Simulator Footer */}
      {connectionMode === 'demo' && (
        <Box>
          <Divider sx={{ mb: 2 }} />
          <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1} mb={1.25}>
            <Stack direction="row" spacing={0.75} alignItems="center">
              <ScienceIcon color="primary" fontSize="small" />
              <Typography variant="body2" fontWeight={700}>
                {strings.simTitle}
              </Typography>
            </Stack>
            <FormControlLabel
              control={
                <Switch
                  checked={autoSim}
                  onChange={(_e, checked) => onToggleAutoSim(checked)}
                />
              }
              label={<Typography variant="caption">{strings.autoSim}</Typography>}
            />
          </Stack>

          <Stack direction="row" flexWrap="wrap" gap={1}>
            <Button
              variant="outlined"
              startIcon={<WaterDropIcon />}
              onClick={() => onSimDrop('wet')}
              sx={{ borderColor: DESIGN_TOKENS.hairline, color: DESIGN_TOKENS.steelWet }}
            >
              {strings.simWet}
            </Button>
            <Button
              variant="outlined"
              startIcon={<Inventory2Icon />}
              onClick={() => onSimDrop('dry')}
              sx={{ borderColor: DESIGN_TOKENS.hairline, color: DESIGN_TOKENS.stoneDry }}
            >
              {strings.simDry}
            </Button>
            <Button
              variant="outlined"
              color="inherit"
              startIcon={<DeleteSweepIcon />}
              onClick={onSimEmpty}
              sx={{ borderColor: DESIGN_TOKENS.hairline }}
            >
              {strings.simEmpty}
            </Button>
          </Stack>
        </Box>
      )}
    </Paper>
  );
};

export default RemoteControlPanel;
