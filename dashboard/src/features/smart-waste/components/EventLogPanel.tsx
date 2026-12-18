import React, { useMemo, useState } from 'react';
import { Box, Button, Chip, Divider, Paper, Stack, Typography } from '@mui/material';
import { keyframes } from '@mui/system';
import DownloadIcon from '@mui/icons-material/Download';
import ClearAllIcon from '@mui/icons-material/ClearAll';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import { DESIGN_TOKENS } from '@/theme/theme';
import type { EventLogItem, LogCategory, LogFilter } from '~features/smart-waste/types';
import { exportLogsToCsv, type DashboardStrings } from '~features/smart-waste/helpers/i18n';

const logEnter = keyframes`
  from {
    opacity: 0;
    transform: translateY(-6px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

interface EventLogPanelProps {
  logs: EventLogItem[];
  strings: DashboardStrings;
  isDemoMode: boolean;
  onClearLogs: () => void;
  onQuickSimulate: () => void;
}

const BADGE_COLOR: Record<LogCategory, 'secondary' | 'primary' | 'error' | 'warning'> = {
  INFO: 'secondary',
  CMD: 'primary',
  ALERT: 'error',
  API: 'warning',
};

export const EventLogPanel: React.FC<EventLogPanelProps> = ({
  logs,
  strings,
  isDemoMode,
  onClearLogs,
  onQuickSimulate,
}) => {
  const [filter, setFilter] = useState<LogFilter>('ALL');

  const filteredLogs = useMemo(() => {
    if (filter === 'ALL') return logs;
    return logs.filter((l) => l.type === filter);
  }, [filter, logs]);

  const filters: { key: LogFilter; label: string }[] = [
    { key: 'ALL', label: strings.allFilter },
    { key: 'INFO', label: 'INFO' },
    { key: 'CMD', label: 'CMD' },
    { key: 'ALERT', label: 'ALERT' },
    { key: 'API', label: 'API' },
  ];

  return (
    <Paper sx={{ p: 2.5 }}>
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" flexWrap="wrap" gap={1.5} mb={1.5}>
        <Box>
          <Typography variant="h6" fontSize="1.05rem">
            {strings.logTitle}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {strings.logSub}
          </Typography>
        </Box>

        <Stack direction="row" spacing={1}>
          <Button
            size="small"
            variant="outlined"
            startIcon={<DownloadIcon />}
            onClick={() => exportLogsToCsv(logs)}
            disabled={logs.length === 0}
            sx={{ borderColor: DESIGN_TOKENS.hairline }}
          >
            {strings.exportCsv}
          </Button>
          <Button
            size="small"
            variant="outlined"
            color="inherit"
            startIcon={<ClearAllIcon />}
            onClick={onClearLogs}
            disabled={logs.length === 0}
            sx={{ borderColor: DESIGN_TOKENS.hairline }}
          >
            {strings.clearLog}
          </Button>
        </Stack>
      </Stack>

      <Stack direction="row" spacing={0.75} flexWrap="wrap" mb={1.5}>
        {filters.map((item) => (
          <Chip
            key={item.key}
            label={item.label}
            size="small"
            clickable
            color={filter === item.key ? 'primary' : 'default'}
            variant={filter === item.key ? 'filled' : 'outlined'}
            onClick={() => setFilter(item.key)}
            sx={{
              fontFamily: DESIGN_TOKENS.monoFont,
              fontSize: 11,
              borderColor: DESIGN_TOKENS.hairline,
            }}
          />
        ))}
      </Stack>

      <Divider />

      <Box sx={{ maxHeight: 460, overflowY: 'auto' }}>
        {filteredLogs.length === 0 ? (
          <Stack spacing={1.5} alignItems="center" sx={{ py: 5, px: 2, textAlign: 'center' }}>
            <Typography variant="body2" fontWeight={700}>
              {strings.emptyLogs}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ maxWidth: 380 }}>
              {strings.emptyLogsHint}
            </Typography>
            {isDemoMode && (
              <Button
                size="small"
                variant="outlined"
                startIcon={<PlayArrowIcon />}
                onClick={onQuickSimulate}
                sx={{ borderColor: DESIGN_TOKENS.hairline }}
              >
                {strings.runSampleEvent}
              </Button>
            )}
          </Stack>
        ) : (
          filteredLogs.map((entry, idx) => (
            <Box
              key={entry.id}
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 1.5,
                py: 1.25,
                px: 0.75,
                borderBottom: idx < filteredLogs.length - 1 ? `1px solid ${DESIGN_TOKENS.hairline}` : 'none',
                '@media (prefers-reduced-motion: no-preference)': {
                  animation: `${logEnter} 0.28s cubic-bezier(0.22, 1, 0.36, 1) both`,
                  animationDelay: `${Math.min(idx * 25, 220)}ms`,
                },
              }}
            >
              <Stack direction="row" spacing={1.25} alignItems="center" sx={{ minWidth: 0 }}>
                <Chip
                  label={entry.type}
                  size="small"
                  color={BADGE_COLOR[entry.type]}
                  variant="outlined"
                  sx={{
                    height: 22,
                    fontFamily: DESIGN_TOKENS.monoFont,
                    fontSize: 10.5,
                    fontWeight: 700,
                    flexShrink: 0,
                  }}
                />
                <Typography variant="body2" fontSize={13.5} noWrap title={entry.message}>
                  {entry.message}
                </Typography>
              </Stack>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ fontFamily: DESIGN_TOKENS.monoFont, fontVariantNumeric: 'tabular-nums', flexShrink: 0 }}
              >
                {entry.time}
              </Typography>
            </Box>
          ))
        )}
      </Box>
    </Paper>
  );
};

export default EventLogPanel;
