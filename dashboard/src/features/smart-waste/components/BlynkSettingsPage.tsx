import React, { useEffect, useState } from 'react';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Alert,
  Box,
  Button,
  Divider,
  FormControlLabel,
  Grid,
  IconButton,
  InputAdornment,
  MenuItem,
  Paper,
  Stack,
  Switch,
  TextField,
  Typography,
} from '@mui/material';
import { keyframes } from '@mui/system';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import NotificationAddIcon from '@mui/icons-material/NotificationAdd';
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive';
import WifiFindIcon from '@mui/icons-material/WifiFind';
import SaveIcon from '@mui/icons-material/Save';
import { DESIGN_TOKENS } from '@/theme/theme';
import {
  checkHardwareConnected,
  DEFAULT_PINS,
} from '~features/smart-waste/api/smartWasteApi';
import type { BrowserNotificationPermissionState } from '~features/smart-waste/helpers/notifications';
import type { BlynkConfig, NotificationPreferences, VirtualPinMap } from '~features/smart-waste/types';
import type { DashboardStrings } from '~features/smart-waste/helpers/i18n';

interface BlynkSettingsPageProps {
  config: BlynkConfig;
  strings: DashboardStrings;
  browserPermission: BrowserNotificationPermissionState;
  onRequestBrowserPermission: () => Promise<BrowserNotificationPermissionState>;
  onSendTestAlert: () => void;
  onSave: (nextConfig: BlynkConfig) => void;
}

const busFlowForward = keyframes`
  0% { stroke-dashoffset: 24; }
  100% { stroke-dashoffset: 0; }
`;

const busFlowReverse = keyframes`
  0% { stroke-dashoffset: 0; }
  100% { stroke-dashoffset: 24; }
`;

const mcuHeartbeat = keyframes`
  0%, 100% { transform: scale(1); opacity: 0.65; }
  50% { transform: scale(1.45); opacity: 1; }
`;

const BLYNK_SERVERS = [
  { value: 'blynk.cloud', label: 'blynk.cloud (Auto / Global)' },
  { value: 'fra1.blynk.cloud', label: 'fra1.blynk.cloud (Europe - Frankfurt)' },
  { value: 'lon1.blynk.cloud', label: 'lon1.blynk.cloud (Europe - London)' },
  { value: 'ny3.blynk.cloud', label: 'ny3.blynk.cloud (US - New York)' },
  { value: 'sgp1.blynk.cloud', label: 'sgp1.blynk.cloud (Asia - Singapore)' },
  { value: 'blr1.blynk.cloud', label: 'blr1.blynk.cloud (Asia - Bangalore)' },
];

const WIRING_ROWS = [
  { part: 'Inlet Ultrasonic #1 TRIG/ECHO', uno: '12 / 11', esp32: '32 / 34', esp8266: 'D7 / D2' },
  { part: 'Wet Ultrasonic #2 TRIG/ECHO', uno: '10 / 9', esp32: '25 / 26', esp8266: 'D0 / D5' },
  { part: 'Dry Ultrasonic #3 TRIG/ECHO', uno: '7 / 6', esp32: '27 / 14', esp8266: 'D4 / D6' },
  { part: 'Soil Moisture Sensor (AO)', uno: 'A0', esp32: 'GPIO 35', esp8266: 'A0' },
  { part: 'Servo Diverter PWM', uno: 'Pin 8', esp32: 'GPIO 13', esp8266: 'D1 (GPIO5)' },
];

export const BlynkSettingsPage: React.FC<BlynkSettingsPageProps> = ({
  config,
  strings,
  browserPermission,
  onRequestBrowserPermission,
  onSendTestAlert,
  onSave,
}) => {
  const [authToken, setAuthToken] = useState(config.authToken);
  const [server, setServer] = useState(config.server);
  const [pollInterval, setPollInterval] = useState(config.pollInterval);
  const [alertThreshold, setAlertThreshold] = useState(config.alertThreshold);
  const [pins, setPins] = useState<VirtualPinMap>(config.pins);
  const [notifPrefs, setNotifPrefs] = useState<NotificationPreferences>(config.notifications);
  const [showToken, setShowToken] = useState(false);
  const [thresholdError, setThresholdError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<{ severity: 'success' | 'warning' | 'error'; text: string } | null>(null);

  useEffect(() => {
    setAuthToken(config.authToken);
    setServer(config.server);
    setPollInterval(config.pollInterval);
    setAlertThreshold(config.alertThreshold);
    setPins(config.pins);
    setNotifPrefs(config.notifications);
  }, [config]);

  const handleTestConnection = async () => {
    const token = authToken.trim();
    if (!token) {
      setStatusMsg({
        severity: 'warning',
        text: config.lang === 'ar' ? 'يرجى إدخال Auth Token أولاً.' : 'Please enter an Auth Token first.',
      });
      return;
    }

    try {
      const online = await checkHardwareConnected(server, token);
      if (online) {
        setStatusMsg({
          severity: 'success',
          text:
            config.lang === 'ar'
              ? 'التوكن صحيح والجهاز متصل حالياً (Online).'
              : 'Token valid and device is currently Online.',
        });
      } else {
        setStatusMsg({
          severity: 'warning',
          text:
            config.lang === 'ar'
              ? 'التوكن مقبول لكن الميكروكنترولر غير متصل حالياً (Offline).'
              : 'Token accepted, but hardware device is currently Offline.',
        });
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Connection failed';
      setStatusMsg({ severity: 'error', text: message });
    }
  };

  const handleCopyLink = async () => {
    const token = authToken.trim();
    if (!token) {
      setStatusMsg({
        severity: 'warning',
        text:
          config.lang === 'ar'
            ? 'أدخل Auth Token أولاً لإنشاء رابط الربط المباشر.'
            : 'Enter an Auth Token first to generate a share link.',
      });
      return;
    }

    const shareUrl = new URL(window.location.href);
    shareUrl.searchParams.set('token', token);
    shareUrl.searchParams.set('server', server);
    const linkText = shareUrl.toString();

    try {
      await navigator.clipboard.writeText(linkText);
      setStatusMsg({
        severity: 'success',
        text:
          config.lang === 'ar'
            ? 'تم نسخ رابط الربط المباشر. يمكنك فتحه مباشرة أو إرساله للفريق.'
            : 'Shareable live link copied to clipboard.',
      });
    } catch {
      setStatusMsg({ severity: 'warning', text: linkText });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (alertThreshold < 50 || alertThreshold > 100) {
      setThresholdError(
        config.lang === 'ar' ? 'القيمة يجب أن تكون بين 50 و 100.' : 'Threshold must be between 50 and 100.',
      );
      return;
    }
    setThresholdError(null);
    const trimmed = authToken.trim();
    onSave({
      ...config,
      authToken: trimmed,
      server,
      pollInterval: Number(pollInterval) || 3000,
      alertThreshold: Math.max(50, Math.min(100, Number(alertThreshold) || 85)),
      connectionMode: trimmed ? 'live' : config.connectionMode,
      pins,
      notifications: notifPrefs,
    });
  };

  const handleToggleBrowserPush = async (checked: boolean) => {
    if (!checked) {
      setNotifPrefs((prev) => ({ ...prev, browserPushEnabled: false }));
      return;
    }
    const perm = await onRequestBrowserPermission();
    if (perm === 'granted') {
      setNotifPrefs((prev) => ({ ...prev, browserPushEnabled: true }));
    } else {
      setNotifPrefs((prev) => ({ ...prev, browserPushEnabled: false }));
      setStatusMsg({
        severity: 'warning',
        text: perm === 'unsupported' ? strings.browserPushUnsupported : strings.browserPushBlocked,
      });
    }
  };

  const pinFields: { key: keyof VirtualPinMap; label: string }[] = [
    { key: 'wetFill', label: 'Wet Fill' },
    { key: 'dryFill', label: 'Dry Fill' },
    { key: 'moisture', label: 'Moisture' },
    { key: 'lastType', label: 'Last Type' },
    { key: 'mode', label: 'Mode' },
    { key: 'servoPos', label: 'Servo Pos' },
    { key: 'systemActive', label: 'System Active' },
    { key: 'wetCount', label: 'Wet Count' },
    { key: 'dryCount', label: 'Dry Count' },
    { key: 'reset', label: 'Reset Trigger' },
  ];

  return (
    <Grid container spacing={2.25} alignItems="flex-start">
      <Grid size={{ xs: 12, lg: 7 }}>
        <Paper sx={{ p: 2.5 }}>
          <Typography variant="h6" fontSize="1.05rem" mb={2}>
            {strings.modalTitle}
          </Typography>
          <Divider sx={{ mb: 2.25 }} />

          <form onSubmit={handleSubmit}>
            <Stack spacing={2.25}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}>
                <Typography component="label" htmlFor="blynk-token-input" variant="body2" fontWeight={700}>
                  {strings.authTokenLabel}
                </Typography>
                <TextField
                  id="blynk-token-input"
                  type={showToken ? 'text' : 'password'}
                  value={authToken}
                  onChange={(e) => setAuthToken(e.target.value)}
                  placeholder="BLYNK_AUTH_TOKEN"
                  fullWidth
                  slotProps={{
                    input: {
                      sx: { fontFamily: DESIGN_TOKENS.monoFont, bgcolor: DESIGN_TOKENS.recessed },
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            aria-label={showToken ? 'Hide token' : 'Show token'}
                            onClick={() => setShowToken((p) => !p)}
                            edge="end"
                          >
                            {showToken ? <VisibilityOffIcon /> : <VisibilityIcon />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    },
                  }}
                />
                <Typography variant="caption" color="text.secondary">
                  {strings.authTokenHint}
                </Typography>
              </Box>

              <Grid container spacing={1.5}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}>
                    <Typography component="label" htmlFor="blynk-server-select" variant="body2" fontWeight={700}>
                      {strings.serverLabel}
                    </Typography>
                    <TextField
                      id="blynk-server-select"
                      select
                      value={server}
                      onChange={(e) => setServer(e.target.value)}
                      fullWidth
                      slotProps={{ input: { sx: { bgcolor: DESIGN_TOKENS.recessed } } }}
                    >
                      {BLYNK_SERVERS.map((s) => (
                        <MenuItem key={s.value} value={s.value}>
                          {s.label}
                        </MenuItem>
                      ))}
                    </TextField>
                  </Box>
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}>
                    <Typography component="label" htmlFor="blynk-interval-select" variant="body2" fontWeight={700}>
                      {strings.intervalLabel}
                    </Typography>
                    <TextField
                      id="blynk-interval-select"
                      select
                      value={pollInterval}
                      onChange={(e) => setPollInterval(Number(e.target.value))}
                      fullWidth
                      slotProps={{
                        input: { sx: { fontFamily: DESIGN_TOKENS.monoFont, bgcolor: DESIGN_TOKENS.recessed } },
                      }}
                    >
                      <MenuItem value={2000}>2s (2000ms)</MenuItem>
                      <MenuItem value={3000}>3s (3000ms)</MenuItem>
                      <MenuItem value={5000}>5s (5000ms)</MenuItem>
                      <MenuItem value={10000}>10s (10000ms)</MenuItem>
                    </TextField>
                  </Box>
                </Grid>
              </Grid>

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}>
                <Typography component="label" htmlFor="blynk-threshold-input" variant="body2" fontWeight={700}>
                  {strings.thresholdLabel}
                </Typography>
                <TextField
                  id="blynk-threshold-input"
                  type="number"
                  value={alertThreshold}
                  onChange={(e) => setAlertThreshold(Number(e.target.value))}
                  error={Boolean(thresholdError)}
                  fullWidth
                  slotProps={{
                    htmlInput: { min: 50, max: 100 },
                    input: { sx: { fontFamily: DESIGN_TOKENS.monoFont, bgcolor: DESIGN_TOKENS.recessed } },
                  }}
                />
                {thresholdError && (
                  <Typography variant="caption" color="error.main">
                    {thresholdError}
                  </Typography>
                )}
              </Box>

              <Accordion sx={{ bgcolor: DESIGN_TOKENS.recessed, borderRadius: '8px !important' }}>
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <Typography variant="body2" fontWeight={700}>
                    {strings.pinMappingTitle}
                  </Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <Grid container spacing={1.25}>
                    {pinFields.map((pf) => (
                      <Grid key={pf.key} size={{ xs: 6 }}>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                          <Typography component="label" variant="caption" color="text.secondary" fontWeight={700}>
                            {pf.label}
                          </Typography>
                          <TextField
                            size="small"
                            value={pins[pf.key]}
                            onChange={(e) =>
                              setPins((prev) => ({
                                ...prev,
                                [pf.key]: e.target.value,
                              }))
                            }
                            slotProps={{
                              input: { sx: { fontFamily: DESIGN_TOKENS.monoFont, bgcolor: DESIGN_TOKENS.graphite } },
                            }}
                            fullWidth
                          />
                        </Box>
                      </Grid>
                    ))}
                  </Grid>
                  <Button size="small" sx={{ mt: 1.5 }} onClick={() => setPins({ ...DEFAULT_PINS })}>
                    {strings.resetPins}
                  </Button>
                </AccordionDetails>
              </Accordion>

              <Box
                sx={{
                  p: 2,
                  borderRadius: 2,
                  bgcolor: DESIGN_TOKENS.recessed,
                  border: `1px solid ${DESIGN_TOKENS.hairline}`,
                }}
              >
                <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1} mb={1}>
                  <Stack direction="row" alignItems="center" gap={1}>
                    <NotificationsActiveIcon sx={{ fontSize: 18, color: DESIGN_TOKENS.verdigris }} />
                    <Typography variant="subtitle2" fontWeight={700}>
                      {strings.notifPrefsTitle}
                    </Typography>
                  </Stack>
                  <Button
                    size="small"
                    variant="outlined"
                    startIcon={<NotificationAddIcon fontSize="small" />}
                    onClick={onSendTestAlert}
                    sx={{ borderColor: DESIGN_TOKENS.hairline }}
                  >
                    {strings.sendTestAlert}
                  </Button>
                </Stack>
                <Typography variant="caption" color="text.secondary" display="block" mb={1.25}>
                  {strings.notifPrefsSub}
                </Typography>

                <Stack spacing={0.5}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={notifPrefs.browserPushEnabled && browserPermission === 'granted'}
                        disabled={browserPermission === 'unsupported'}
                        onChange={(e) => void handleToggleBrowserPush(e.target.checked)}
                      />
                    }
                    label={
                      <Typography variant="body2">
                        {strings.browserPushLabel}
                        {browserPermission === 'denied' ? ` (${strings.browserPushBlocked})` : ''}
                      </Typography>
                    }
                  />
                  <FormControlLabel
                    control={
                      <Switch
                        checked={notifPrefs.soundEnabled}
                        onChange={(e) =>
                          setNotifPrefs((prev) => ({ ...prev, soundEnabled: e.target.checked }))
                        }
                      />
                    }
                    label={<Typography variant="body2">{strings.soundAlertsLabel}</Typography>}
                  />
                  <FormControlLabel
                    control={
                      <Switch
                        checked={notifPrefs.notifyNearFull}
                        onChange={(e) =>
                          setNotifPrefs((prev) => ({ ...prev, notifyNearFull: e.target.checked }))
                        }
                      />
                    }
                    label={<Typography variant="body2">{strings.nearFullAlertsLabel}</Typography>}
                  />
                  <FormControlLabel
                    control={
                      <Switch
                        checked={notifPrefs.notifyOnConnectionChange}
                        onChange={(e) =>
                          setNotifPrefs((prev) => ({
                            ...prev,
                            notifyOnConnectionChange: e.target.checked,
                          }))
                        }
                      />
                    }
                    label={<Typography variant="body2">{strings.connectionAlertsLabel}</Typography>}
                  />
                </Stack>
              </Box>

              {statusMsg && <Alert severity={statusMsg.severity}>{statusMsg.text}</Alert>}

              <Stack direction="row" flexWrap="wrap" justifyContent="flex-end" gap={1}>
                <Button variant="outlined" startIcon={<ContentCopyIcon />} onClick={handleCopyLink}>
                  {strings.copyLink}
                </Button>
                <Button variant="outlined" startIcon={<WifiFindIcon />} onClick={handleTestConnection}>
                  {strings.testConn}
                </Button>
                <Button type="submit" variant="contained" startIcon={<SaveIcon />}>
                  {strings.saveApply}
                </Button>
              </Stack>
            </Stack>
          </form>
        </Paper>
      </Grid>

      <Grid size={{ xs: 12, lg: 5 }}>
        <Paper sx={{ p: 2.5 }}>
          <Typography variant="h6" fontSize="1.05rem">
            {strings.wiringTitle}
          </Typography>
          <Typography variant="caption" color="text.secondary" display="block" mb={1.5}>
            {strings.wiringSub}
          </Typography>

          <Divider />

          {/* Animated Hardware Bus Schematic SVG */}
          <Box
            sx={{
              mt: 1.75,
              mb: 1.75,
              p: 1.25,
              borderRadius: 2,
              bgcolor: DESIGN_TOKENS.obsidian,
              border: `1px solid ${DESIGN_TOKENS.hairline}`,
              '& svg': { width: '100%', height: 126, display: 'block' },
              '& .bus-line': {
                fill: 'none',
                strokeDasharray: '6 4',
                strokeWidth: 1.6,
              },
              '& .mcu-led': {
                transformBox: 'fill-box',
                transformOrigin: 'center',
              },
              '@media (prefers-reduced-motion: no-preference)': {
                '& .bus-line.forward': {
                  animation: `${busFlowForward} 1.4s linear infinite`,
                },
                '& .bus-line.reverse': {
                  animation: `${busFlowReverse} 1.4s linear infinite`,
                },
                '& .mcu-led': {
                  animation: `${mcuHeartbeat} 1.6s ease-in-out infinite`,
                },
              },
            }}
          >
            <svg viewBox="0 0 420 126" role="img" aria-label="Sensor to MCU to Cloud Signal Schematic">
              {/* Left Sensor & Actuator Blocks */}
              <rect x="8" y="10" width="110" height="28" rx="5" fill={DESIGN_TOKENS.recessed} stroke={DESIGN_TOKENS.steelWet} strokeWidth="1" />
              <text x="63" y="27" textAnchor="middle" fill={DESIGN_TOKENS.chalk} fontFamily={DESIGN_TOKENS.monoFont} fontSize="8.5" fontWeight="700">
                3x HC-SR04 (US)
              </text>

              <rect x="8" y="49" width="110" height="28" rx="5" fill={DESIGN_TOKENS.recessed} stroke={DESIGN_TOKENS.verdigris} strokeWidth="1" />
              <text x="63" y="66" textAnchor="middle" fill={DESIGN_TOKENS.chalk} fontFamily={DESIGN_TOKENS.monoFont} fontSize="8.5" fontWeight="700">
                MOISTURE (A0)
              </text>

              <rect x="8" y="88" width="110" height="28" rx="5" fill={DESIGN_TOKENS.recessed} stroke={DESIGN_TOKENS.ochreWarn} strokeWidth="1" />
              <text x="63" y="105" textAnchor="middle" fill={DESIGN_TOKENS.chalk} fontFamily={DESIGN_TOKENS.monoFont} fontSize="8.5" fontWeight="700">
                SG90 SERVO (D8)
              </text>

              {/* Center MCU Node */}
              <rect x="166" y="28" width="88" height="70" rx="7" fill={DESIGN_TOKENS.graphite} stroke={DESIGN_TOKENS.verdigris} strokeWidth="1.4" />
              <circle cx="242" cy="39" r="3" fill={DESIGN_TOKENS.verdigris} className="mcu-led" />
              <text x="210" y="59" textAnchor="middle" fill={DESIGN_TOKENS.chalk} fontFamily={DESIGN_TOKENS.monoFont} fontSize="9.5" fontWeight="700">
                UNO / ESP32
              </text>
              <text x="210" y="74" textAnchor="middle" fill={DESIGN_TOKENS.ash} fontFamily={DESIGN_TOKENS.monoFont} fontSize="7.5">
                CONTROLLER
              </text>

              {/* Right Cloud / USB Node */}
              <rect x="302" y="28" width="110" height="70" rx="7" fill={DESIGN_TOKENS.recessed} stroke={DESIGN_TOKENS.hairline} strokeWidth="1.2" />
              <text x="357" y="58" textAnchor="middle" fill={DESIGN_TOKENS.verdigris} fontFamily={DESIGN_TOKENS.monoFont} fontSize="9" fontWeight="700">
                USB / BLYNK
              </text>
              <text x="357" y="74" textAnchor="middle" fill={DESIGN_TOKENS.ash} fontFamily={DESIGN_TOKENS.monoFont} fontSize="7.8">
                PINS V0 - V9
              </text>

              {/* Animated Signal Bus Traces */}
              <path d="M 118 24 L 142 24 L 142 46 L 166 46" stroke={DESIGN_TOKENS.steelWet} className="bus-line forward" />
              <path d="M 118 63 L 166 63" stroke={DESIGN_TOKENS.verdigris} className="bus-line forward" />
              <path d="M 166 84 L 142 84 L 142 102 L 118 102" stroke={DESIGN_TOKENS.ochreWarn} className="bus-line reverse" />

              {/* Bi-directional Link MCU <-> Cloud/USB */}
              <path d="M 254 54 L 302 54" stroke={DESIGN_TOKENS.verdigris} className="bus-line forward" />
              <path d="M 302 72 L 254 72" stroke={DESIGN_TOKENS.stoneDry} className="bus-line reverse" />
            </svg>
          </Box>

          <Box sx={{ overflowX: 'auto' }}>
            <Stack divider={<Divider />}>
              {WIRING_ROWS.map((row) => (
                <Stack
                  key={row.part}
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                  gap={1}
                  sx={{ py: 1.25 }}
                >
                  <Typography variant="body2" fontWeight={600}>
                    {row.part}
                  </Typography>
                  <Typography
                    variant="caption"
                    sx={{ fontFamily: DESIGN_TOKENS.monoFont, color: DESIGN_TOKENS.verdigris }}
                  >
                    Uno: {row.uno} | ESP32: {row.esp32} | 8266: {row.esp8266}
                  </Typography>
                </Stack>
              ))}
            </Stack>
          </Box>

          <Divider sx={{ my: 2 }} />

          <Typography variant="subtitle2" fontWeight={700} mb={1}>
            {strings.pinContractTitle}
          </Typography>
          <Grid container spacing={1}>
            {pinFields.map((pf) => (
              <Grid key={`ref-${pf.key}`} size={{ xs: 6 }}>
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  sx={{
                    px: 1.25,
                    py: 0.75,
                    borderRadius: 1,
                    bgcolor: DESIGN_TOKENS.recessed,
                    border: `1px solid ${DESIGN_TOKENS.hairline}`,
                    fontFamily: DESIGN_TOKENS.monoFont,
                    fontSize: 12,
                  }}
                >
                  <span>{pf.label}</span>
                  <strong style={{ color: DESIGN_TOKENS.verdigris }}>{pins[pf.key]}</strong>
                </Stack>
              </Grid>
            ))}
          </Grid>
        </Paper>
      </Grid>
    </Grid>
  );
};

export default BlynkSettingsPage;
