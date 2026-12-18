import React from 'react';
import { Box, Button, Divider, Grid, Paper, Stack, Typography } from '@mui/material';
import { keyframes } from '@mui/system';
import WaterDropIcon from '@mui/icons-material/WaterDrop';
import Inventory2Icon from '@mui/icons-material/Inventory2';
import DeleteSweepIcon from '@mui/icons-material/DeleteSweep';
import { DESIGN_TOKENS } from '@/theme/theme';
import TelemetryChart from '~features/smart-waste/components/TelemetryChart';
import type { ConnectionMode, WasteTelemetry } from '~features/smart-waste/types';
import type { DashboardStrings } from '~features/smart-waste/helpers/i18n';

const compassSpin = keyframes`
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
`;

const radarWave = keyframes`
  0% { opacity: 0.75; transform: translateY(0); }
  100% { opacity: 0; transform: translateY(18px); }
`;

const sheenSweep = keyframes`
  0% { transform: translateX(-120%); }
  65%, 100% { transform: translateX(260%); }
`;

interface AnalyticsPageProps {
  telemetry: WasteTelemetry;
  alertThreshold: number;
  connectionMode: ConnectionMode;
  strings: DashboardStrings;
  onSimDrop: (type: 'wet' | 'dry') => void;
  onSimEmpty: () => void;
}

const COMPASS_ANGLES = Array.from({ length: 12 }, (_, i) => i * 30);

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

  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const wetArc = (wetShare / 100) * circumference;
  const dryArc = (dryShare / 100) * circumference;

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

          {/* Animated Split-Axis Distribution Ring SVG */}
          <Box
            sx={{
              p: 1.25,
              borderRadius: 2,
              bgcolor: DESIGN_TOKENS.obsidian,
              border: `1px solid ${DESIGN_TOKENS.hairline}`,
              display: 'flex',
              justifyContent: 'center',
              '& svg': { width: 164, height: 164, display: 'block' },
              '& .ring-arc': {
                transition: 'stroke-dasharray 0.65s cubic-bezier(0.22, 1, 0.36, 1), stroke-dashoffset 0.65s cubic-bezier(0.22, 1, 0.36, 1)',
              },
              '& .compass-ring': {
                transformOrigin: '90px 90px',
              },
              '@media (prefers-reduced-motion: no-preference)': {
                '& .compass-ring': {
                  animation: `${compassSpin} 28s linear infinite`,
                },
              },
            }}
          >
            <svg viewBox="0 0 180 180" role="img" aria-label="Split-Axis Sorting Ratio Ring">
              <g className="compass-ring">
                <circle
                  cx="90"
                  cy="90"
                  r="76"
                  fill="none"
                  stroke={DESIGN_TOKENS.hairline}
                  strokeWidth="1"
                  strokeDasharray="3 5"
                />
                {COMPASS_ANGLES.map((deg) => (
                  <line
                    key={deg}
                    x1="90"
                    y1="10"
                    x2="90"
                    y2="16"
                    stroke={deg % 90 === 0 ? DESIGN_TOKENS.verdigris : DESIGN_TOKENS.ash}
                    strokeWidth={deg % 90 === 0 ? '1.6' : '1'}
                    opacity="0.7"
                    transform={`rotate(${deg} 90 90)`}
                  />
                ))}
              </g>

              <circle
                cx="90"
                cy="90"
                r={radius}
                fill="none"
                stroke={DESIGN_TOKENS.recessed}
                strokeWidth="12"
              />
              {/* Wet Arc */}
              <circle
                cx="90"
                cy="90"
                r={radius}
                fill="none"
                stroke={DESIGN_TOKENS.steelWet}
                strokeWidth="12"
                strokeDasharray={`${wetArc} ${circumference}`}
                transform="rotate(-90 90 90)"
                className="ring-arc"
              />
              {/* Dry Arc */}
              <circle
                cx="90"
                cy="90"
                r={radius}
                fill="none"
                stroke={DESIGN_TOKENS.stoneDry}
                strokeWidth="12"
                strokeDasharray={`${dryArc} ${circumference}`}
                strokeDashoffset={-wetArc}
                transform="rotate(-90 90 90)"
                className="ring-arc"
              />

              <text
                x="90"
                y="84"
                textAnchor="middle"
                fill={DESIGN_TOKENS.chalk}
                fontFamily={DESIGN_TOKENS.monoFont}
                fontSize="24"
                fontWeight="700"
              >
                {total}
              </text>
              <text
                x="90"
                y="104"
                textAnchor="middle"
                fill={DESIGN_TOKENS.ash}
                fontFamily={DESIGN_TOKENS.monoFont}
                fontSize="9"
                fontWeight="700"
                letterSpacing="1"
              >
                W {wetShare}% : D {dryShare}%
              </text>
            </svg>
          </Box>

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
                <Box
                  sx={{
                    position: 'relative',
                    overflow: 'hidden',
                    width: `${wetShare}%`,
                    height: '100%',
                    bgcolor: DESIGN_TOKENS.steelWet,
                    transition: 'width 0.45s ease',
                    '&::after': {
                      content: '""',
                      position: 'absolute',
                      inset: 0,
                      width: '45%',
                      background: 'linear-gradient(90deg, transparent, rgba(241, 243, 245, 0.3), transparent)',
                      '@media (prefers-reduced-motion: no-preference)': {
                        animation: `${sheenSweep} 2.8s ease-in-out infinite`,
                      },
                    },
                  }}
                />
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
                <Box
                  sx={{
                    position: 'relative',
                    overflow: 'hidden',
                    width: `${dryShare}%`,
                    height: '100%',
                    bgcolor: DESIGN_TOKENS.stoneDry,
                    transition: 'width 0.45s ease',
                    '&::after': {
                      content: '""',
                      position: 'absolute',
                      inset: 0,
                      width: '45%',
                      background: 'linear-gradient(90deg, transparent, rgba(241, 243, 245, 0.3), transparent)',
                      '@media (prefers-reduced-motion: no-preference)': {
                        animation: `${sheenSweep} 2.8s ease-in-out infinite`,
                        animationDelay: '0.8s',
                      },
                    },
                  }}
                />
              </Box>
            </Box>

            <Divider />

            {/* Animated Dual Ultrasonic Depth Radar SVG */}
            <Box
              sx={{
                p: 1.25,
                borderRadius: 2,
                bgcolor: DESIGN_TOKENS.obsidian,
                border: `1px solid ${DESIGN_TOKENS.hairline}`,
                '& svg': { width: '100%', height: 96, display: 'block' },
                '& .radar-arc': {
                  fill: 'none',
                  stroke: DESIGN_TOKENS.verdigris,
                  strokeWidth: 1.3,
                  strokeLinecap: 'round',
                  opacity: 0,
                },
                '@media (prefers-reduced-motion: no-preference)': {
                  '& .radar-arc': {
                    animation: `${radarWave} 2.1s ease-out infinite`,
                  },
                  '& .radar-arc.w2': {
                    animationDelay: '0.7s',
                  },
                },
              }}
            >
              <svg viewBox="0 0 280 96" role="img" aria-label="Dual Ultrasonic Clearance Radar">
                {/* Wet Ultrasonic Sensor Head */}
                <rect x="46" y="6" width="48" height="10" rx="3" fill={DESIGN_TOKENS.recessed} stroke={DESIGN_TOKENS.hairline} />
                <circle cx="58" cy="11" r="2.5" fill={DESIGN_TOKENS.steelWet} />
                <circle cx="82" cy="11" r="2.5" fill={DESIGN_TOKENS.steelWet} />
                <path d="M 55 21 Q 70 29 85 21" className="radar-arc" />
                <path d="M 49 27 Q 70 37 91 27" className="radar-arc w2" />
                <rect x="44" y="44" width="52" height="28" rx="4" fill={DESIGN_TOKENS.recessed} stroke={DESIGN_TOKENS.hairline} />
                <rect
                  x="44"
                  y={44 + (1 - telemetry.wetFill / 100) * 28}
                  width="52"
                  height={(telemetry.wetFill / 100) * 28}
                  rx="3"
                  fill={telemetry.wetFill >= alertThreshold ? DESIGN_TOKENS.brickAlert : DESIGN_TOKENS.steelWet}
                  opacity="0.78"
                />
                <text x="70" y="88" textAnchor="middle" fill={DESIGN_TOKENS.ash} fontFamily={DESIGN_TOKENS.monoFont} fontSize="8.5" fontWeight="700">
                  WET {calcClearanceCm(telemetry.wetFill)}cm
                </text>

                {/* Center Vertical Divider */}
                <line x1="140" y1="8" x2="140" y2="88" stroke={DESIGN_TOKENS.hairline} strokeWidth="1" strokeDasharray="3 3" />

                {/* Dry Ultrasonic Sensor Head */}
                <rect x="186" y="6" width="48" height="10" rx="3" fill={DESIGN_TOKENS.recessed} stroke={DESIGN_TOKENS.hairline} />
                <circle cx="198" cy="11" r="2.5" fill={DESIGN_TOKENS.stoneDry} />
                <circle cx="222" cy="11" r="2.5" fill={DESIGN_TOKENS.stoneDry} />
                <path d="M 195 21 Q 210 29 225 21" className="radar-arc" />
                <path d="M 189 27 Q 210 37 231 27" className="radar-arc w2" />
                <rect x="184" y="44" width="52" height="28" rx="4" fill={DESIGN_TOKENS.recessed} stroke={DESIGN_TOKENS.hairline} />
                <rect
                  x="184"
                  y={44 + (1 - telemetry.dryFill / 100) * 28}
                  width="52"
                  height={(telemetry.dryFill / 100) * 28}
                  rx="3"
                  fill={telemetry.dryFill >= alertThreshold ? DESIGN_TOKENS.brickAlert : DESIGN_TOKENS.stoneDry}
                  opacity="0.78"
                />
                <text x="210" y="88" textAnchor="middle" fill={DESIGN_TOKENS.ash} fontFamily={DESIGN_TOKENS.monoFont} fontSize="8.5" fontWeight="700">
                  DRY {calcClearanceCm(telemetry.dryFill)}cm
                </text>
              </svg>
            </Box>

            <Stack spacing={1} sx={{ fontFamily: DESIGN_TOKENS.monoFont }}>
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
