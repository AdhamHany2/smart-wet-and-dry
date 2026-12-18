import React from 'react';
import { Box, Button, Chip, Paper, Stack } from '@mui/material';
import PrecisionManufacturingIcon from '@mui/icons-material/PrecisionManufacturing';
import InsightsIcon from '@mui/icons-material/Insights';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import TuneIcon from '@mui/icons-material/Tune';
import { DESIGN_TOKENS } from '@/theme/theme';
import type { DashboardPage } from '~features/smart-waste/types';
import type { DashboardStrings } from '~features/smart-waste/helpers/i18n';

interface NavigationRailProps {
  activePage: DashboardPage;
  logCount: number;
  strings: DashboardStrings;
  onSelectPage: (page: DashboardPage) => void;
}

export const NavigationRail: React.FC<NavigationRailProps> = ({
  activePage,
  logCount,
  strings,
  onSelectPage,
}) => {
  const navItems: { id: DashboardPage; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'overview', label: strings.navOverview, icon: <PrecisionManufacturingIcon fontSize="small" /> },
    { id: 'analytics', label: strings.navAnalytics, icon: <InsightsIcon fontSize="small" /> },
    { id: 'logs', label: strings.navLogs, icon: <ReceiptLongIcon fontSize="small" />, badge: logCount },
    { id: 'settings', label: strings.navSettings, icon: <TuneIcon fontSize="small" /> },
  ];

  return (
    <Paper
      component="nav"
      aria-label="Dashboard Navigation"
      sx={{
        px: { xs: 1, md: 1.5 },
        py: 0.75,
        overflowX: 'auto',
      }}
    >
      <Stack direction="row" spacing={1} alignItems="center" flexWrap={{ xs: 'nowrap', sm: 'wrap' }}>
        {navItems.map((item) => {
          const isActive = activePage === item.id;
          return (
            <Box key={item.id} sx={{ position: 'relative', flexShrink: 0 }}>
              <Button
                onClick={() => onSelectPage(item.id)}
                startIcon={item.icon}
                sx={{
                  minHeight: 44,
                  px: 1.75,
                  color: isActive ? DESIGN_TOKENS.chalk : DESIGN_TOKENS.ash,
                  bgcolor: isActive ? DESIGN_TOKENS.recessed : 'transparent',
                  border: `1px solid ${isActive ? DESIGN_TOKENS.hairline : 'transparent'}`,
                  '&:hover': {
                    bgcolor: DESIGN_TOKENS.recessed,
                    color: DESIGN_TOKENS.chalk,
                  },
                }}
              >
                <span>{item.label}</span>
                {typeof item.badge === 'number' && (
                  <Chip
                    label={item.badge}
                    size="small"
                    sx={{
                      ms: 1,
                      height: 20,
                      fontFamily: DESIGN_TOKENS.monoFont,
                      fontSize: '0.72rem',
                      bgcolor: isActive ? DESIGN_TOKENS.verdigris : DESIGN_TOKENS.obsidian,
                      color: DESIGN_TOKENS.chalk,
                    }}
                  />
                )}
              </Button>
              <Box
                sx={{
                  position: 'absolute',
                  left: 10,
                  right: 10,
                  bottom: 0,
                  height: 2,
                  borderRadius: 1,
                  bgcolor: DESIGN_TOKENS.verdigris,
                  opacity: isActive ? 1 : 0,
                  transform: isActive ? 'scaleX(1)' : 'scaleX(0.3)',
                  transition: 'transform 0.24s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.2s ease',
                }}
              />
            </Box>
          );
        })}
      </Stack>
    </Paper>
  );
};

export default NavigationRail;
