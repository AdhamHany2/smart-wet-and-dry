import React from 'react';
import {
  Box,
  Button,
  Chip,
  IconButton,
  Paper,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from '@mui/material';
import { keyframes } from '@mui/system';
import RecyclingIcon from '@mui/icons-material/Recycling';
import SettingsIcon from '@mui/icons-material/Settings';
import TranslateIcon from '@mui/icons-material/Translate';
import SensorsIcon from '@mui/icons-material/Sensors';
import UsbIcon from '@mui/icons-material/Usb';
import { DESIGN_TOKENS } from '@/theme/theme';
import type { ConnectionMode, LangCode } from '~features/smart-waste/types';
import type { DashboardStrings } from '~features/smart-waste/helpers/i18n';

const syncPulse = keyframes`
  0%, 100% { transform: scale(1); opacity: 0.7; }
  50% { transform: scale(1.35); opacity: 1; }
`;

interface TopControlBarProps {
  strings: DashboardStrings;
  connectionMode: ConnectionMode;
  deviceOnline: boolean;
  apiError: boolean;
  lastSyncTime: string;
  lang: LangCode;
  onModeChange: (mode: ConnectionMode) => void;
  onToggleLang: () => void;
  onOpenSettings: () => void;
}

export const TopControlBar: React.FC<TopControlBarProps> = ({
  strings,
  connectionMode,
  deviceOnline,
  apiError,
  lastSyncTime,
  lang,
  onModeChange,
  onToggleLang,
  onOpenSettings,
}) => {
  const statusMeta = (() => {
    if (connectionMode === 'demo') {
      return { label: strings.connDemo, dotColor: DESIGN_TOKENS.steelWet, active: true };
    }
    if (connectionMode === 'usb') {
      return deviceOnline
        ? { label: strings.connUsb, dotColor: DESIGN_TOKENS.verdigris, active: true }
        : { label: strings.connUsbDisconnected, dotColor: DESIGN_TOKENS.ochreWarn, active: false };
    }
    if (apiError) {
      return { label: strings.connError, dotColor: DESIGN_TOKENS.brickAlert, active: false };
    }
    if (deviceOnline) {
      return { label: strings.connOnline, dotColor: DESIGN_TOKENS.verdigris, active: true };
    }
    return { label: strings.connOffline, dotColor: DESIGN_TOKENS.ochreWarn, active: false };
  })();

  return (
    <Paper
      sx={{
        px: { xs: 2, md: 2.5 },
        py: 1.5,
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 2,
      }}
    >
      <Stack direction="row" spacing={1.5} alignItems="center">
        <Box
          sx={{
            width: 44,
            height: 44,
            borderRadius: 2,
            display: 'grid',
            placeItems: 'center',
            bgcolor: DESIGN_TOKENS.recessed,
            border: `1px solid ${DESIGN_TOKENS.hairline}`,
          }}
        >
          <RecyclingIcon sx={{ color: 'primary.main', fontSize: 24 }} />
        </Box>
        <Box>
          <Typography variant="h6" fontSize="1.05rem" sx={{ lineHeight: 1.25 }}>
            {strings.appTitle}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {strings.appSubtitle}
          </Typography>
        </Box>
      </Stack>

      <Stack direction="row" flexWrap="wrap" alignItems="center" gap={1.25}>
        <Stack
          direction="row"
          spacing={1}
          alignItems="center"
          sx={{
            px: 1.5,
            py: 0.75,
            minHeight: 44,
            borderRadius: 1.5,
            bgcolor: DESIGN_TOKENS.recessed,
            border: `1px solid ${DESIGN_TOKENS.hairline}`,
          }}
        >
          <Box
            component="span"
            sx={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              bgcolor: statusMeta.dotColor,
              flexShrink: 0,
              '@media (prefers-reduced-motion: no-preference)': {
                animation: statusMeta.active ? `${syncPulse} 2.2s ease-in-out infinite` : 'none',
              },
            }}
          />
          <Typography variant="body2" fontWeight={600}>
            {statusMeta.label}
          </Typography>
        </Stack>

        <Chip
          icon={<SensorsIcon sx={{ fontSize: 16 }} />}
          label={`${strings.lastSync}: ${lastSyncTime}`}
          variant="outlined"
          sx={{
            minHeight: 44,
            px: 0.5,
            bgcolor: DESIGN_TOKENS.recessed,
            borderColor: DESIGN_TOKENS.hairline,
            fontFamily: DESIGN_TOKENS.monoFont,
            fontVariantNumeric: 'tabular-nums',
            fontSize: '0.78rem',
            color: 'text.secondary',
          }}
        />

        <ToggleButtonGroup
          size="small"
          exclusive
          value={connectionMode}
          onChange={(_e, val: ConnectionMode | null) => {
            if (val) onModeChange(val);
          }}
          sx={{
            bgcolor: DESIGN_TOKENS.recessed,
            borderRadius: 1.5,
            p: 0.35,
            border: `1px solid ${DESIGN_TOKENS.hairline}`,
            '& .MuiToggleButton-root': {
              border: 'none',
              borderRadius: 1,
              px: 1.5,
              minHeight: 36,
              color: 'text.secondary',
              '&.Mui-selected': {
                bgcolor: 'primary.main',
                color: 'primary.contrastText',
                '&:hover': { bgcolor: 'primary.light' },
              },
            },
          }}
        >
          <ToggleButton value="demo">{strings.demoMode}</ToggleButton>
          <ToggleButton value="usb" sx={{ gap: 0.5 }}>
            <UsbIcon sx={{ fontSize: 16 }} />
            <span>{strings.usbMode}</span>
          </ToggleButton>
          <ToggleButton value="live">{strings.liveMode}</ToggleButton>
        </ToggleButtonGroup>

        <Tooltip title={lang === 'ar' ? 'English' : 'العربية'}>
          <IconButton
            onClick={onToggleLang}
            aria-label={lang === 'ar' ? 'Switch to English' : 'التبديل للعربية'}
            sx={{
              border: `1px solid ${DESIGN_TOKENS.hairline}`,
              bgcolor: DESIGN_TOKENS.recessed,
              px: 1.25,
              gap: 0.5,
              fontFamily: DESIGN_TOKENS.monoFont,
              fontSize: 12,
              fontWeight: 700,
            }}
          >
            <TranslateIcon fontSize="small" />
            <span>{lang === 'ar' ? 'EN' : 'AR'}</span>
          </IconButton>
        </Tooltip>

        <Button
          variant="outlined"
          startIcon={<SettingsIcon />}
          onClick={onOpenSettings}
          sx={{
            borderColor: DESIGN_TOKENS.hairline,
            bgcolor: DESIGN_TOKENS.recessed,
            color: 'text.primary',
          }}
        >
          {strings.settings}
        </Button>
      </Stack>
    </Paper>
  );
};

export default TopControlBar;
