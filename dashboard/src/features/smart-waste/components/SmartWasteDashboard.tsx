import React, { lazy, useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, AlertTitle, Box, Button, Container, Grid, Paper, Stack, Typography } from '@mui/material';
import { keyframes } from '@mui/system';
import { useQueryClient } from '@tanstack/react-query';
import SuspenseLoader from '~components/SuspenseLoader/SuspenseLoader';
import { useMuiSnackbar } from '@/hooks/useMuiSnackbar';
import { DESIGN_TOKENS } from '@/theme/theme';
import { saveBlynkConfig, smartWasteApi } from '~features/smart-waste/api/smartWasteApi';
import { webSerialClient } from '~features/smart-waste/api/webSerialClient';
import { I18N } from '~features/smart-waste/helpers/i18n';
import {
  TELEMETRY_QUERY_KEY,
  useSmartWasteActions,
  useSmartWasteTelemetry,
} from '~features/smart-waste/hooks/useSmartWaste';
import { useWasteNotifications } from '~features/smart-waste/hooks/useWasteNotifications';
import TopControlBar from '~features/smart-waste/components/TopControlBar';
import NavigationRail from '~features/smart-waste/components/NavigationRail';
import NotificationCenterDrawer from '~features/smart-waste/components/NotificationCenterDrawer';
import PageTransition from '~features/smart-waste/components/PageTransition';
import KpiMetricGrid from '~features/smart-waste/components/KpiMetricGrid';
import RemoteControlPanel from '~features/smart-waste/components/RemoteControlPanel';
import type {
  BlynkConfig,
  ConnectionMode,
  DashboardPage,
  LangCode,
} from '~features/smart-waste/types';

const previewPing = keyframes`
  0% { transform: scale(1); opacity: 0.8; }
  100% { transform: scale(2.4); opacity: 0; }
`;

const previewDash = keyframes`
  0% { stroke-dashoffset: 18; }
  100% { stroke-dashoffset: 0; }
`;

// Lazy-load secondary pages per frontend-expert guidelines
const AnalyticsPage = lazy(() => import('~features/smart-waste/components/AnalyticsPage'));
const EventLogPanel = lazy(() => import('~features/smart-waste/components/EventLogPanel'));
const BlynkSettingsPage = lazy(() => import('~features/smart-waste/components/BlynkSettingsPage'));

interface SmartWasteDashboardProps {
  config: BlynkConfig;
  onUpdateConfig: (next: BlynkConfig) => void;
}

export const SmartWasteDashboard: React.FC<SmartWasteDashboardProps> = ({
  config,
  onUpdateConfig,
}) => {
  const { data: telemetry } = useSmartWasteTelemetry(config);
  const actions = useSmartWasteActions(config);
  const wasteNotifs = useWasteNotifications(telemetry, config);
  const queryClient = useQueryClient();
  const { showError, showInfo, showSuccess, showWarning } = useMuiSnackbar();

  const [activePage, setActivePage] = useState<DashboardPage>('overview');
  const [notifDrawerOpen, setNotifDrawerOpen] = useState(false);
  const [autoSim, setAutoSim] = useState(false);

  const strings = useMemo(() => I18N[config.lang], [config.lang]);

  useEffect(() => {
    return () => {
      void webSerialClient.disconnect();
    };
  }, []);

  useEffect(() => {
    if (config.connectionMode !== 'demo' || !autoSim) return;
    const id = setInterval(() => {
      if (telemetry.systemActive === 1 && telemetry.wetFill < 98 && telemetry.dryFill < 98) {
        actions.simulateDrop(Math.random() > 0.48 ? 'dry' : 'wet');
      }
    }, 5000);
    return () => clearInterval(id);
  }, [autoSim, config.connectionMode, telemetry.systemActive, telemetry.wetFill, telemetry.dryFill, actions]);

  const handleModeChange = useCallback(
    async (nextMode: ConnectionMode) => {
      if (nextMode === 'usb') {
        if (!webSerialClient.isSupported()) {
          showError(strings.usbUnsupported);
          return;
        }
        try {
          const usbQueryKey = [TELEMETRY_QUERY_KEY, 'usb', config.server, config.authToken];
          await webSerialClient.connect(
            (line) => {
              const updated = smartWasteApi.ingestUsbTelemetry(line);
              if (updated) {
                queryClient.setQueryData(usbQueryKey, updated);
              }
            },
            (reason) => {
              const disconnected = smartWasteApi.setUsbConnected(false, reason ?? null);
              queryClient.setQueryData(usbQueryKey, disconnected);
            },
          );
          const connected = smartWasteApi.setUsbConnected(true, null);
          queryClient.setQueryData(usbQueryKey, connected);
          const next = { ...config, connectionMode: 'usb' as const };
          saveBlynkConfig(next);
          onUpdateConfig(next);
          showSuccess(strings.connUsb);
        } catch (err) {
          const msg = err instanceof Error ? err.message : 'USB connection canceled';
          showWarning(msg);
        }
        return;
      }

      if (config.connectionMode === 'usb') {
        await webSerialClient.disconnect();
      }

      if (nextMode === 'live' && !config.authToken.trim()) {
        setActivePage('settings');
        showWarning(
          config.lang === 'ar'
            ? 'أدخل Blynk Auth Token أولاً لتفعيل الاتصال المباشر.'
            : 'Enter your Blynk Auth Token first to enable Live Mode.',
        );
        return;
      }
      const next = { ...config, connectionMode: nextMode };
      saveBlynkConfig(next);
      onUpdateConfig(next);
      actions.pushLog(
        nextMode === 'live' ? 'API' : 'INFO',
        nextMode === 'live' ? 'Switched to Blynk Live Mode' : 'Switched to Demo Mode',
      );
      showInfo(nextMode === 'live' ? strings.liveMode : strings.demoMode);
    },
    [
      actions,
      config,
      onUpdateConfig,
      queryClient,
      showError,
      showInfo,
      showSuccess,
      showWarning,
      strings.connUsb,
      strings.demoMode,
      strings.liveMode,
      strings.usbUnsupported,
    ],
  );

  const handleToggleLang = useCallback(() => {
    const nextLang: LangCode = config.lang === 'ar' ? 'en' : 'ar';
    const next = { ...config, lang: nextLang };
    saveBlynkConfig(next);
    onUpdateConfig(next);
  }, [config, onUpdateConfig]);

  const handleSaveSettings = useCallback(
    (nextConfig: BlynkConfig) => {
      saveBlynkConfig(nextConfig);
      onUpdateConfig(nextConfig);
      actions.pushLog('INFO', 'Blynk settings updated');
      showSuccess(nextConfig.lang === 'ar' ? 'تم حفظ الإعدادات بنجاح' : 'Settings saved successfully');
      setActivePage('overview');
    },
    [actions, onUpdateConfig, showSuccess],
  );

  const handleQuickSimulate = useCallback(() => {
    actions.simulateDrop('wet');
  }, [actions]);

  const handleToggleSound = useCallback(() => {
    const next: BlynkConfig = {
      ...config,
      notifications: {
        ...config.notifications,
        soundEnabled: !config.notifications.soundEnabled,
      },
    };
    saveBlynkConfig(next);
    onUpdateConfig(next);
  }, [config, onUpdateConfig]);

  const handleEnableBrowserPush = useCallback(async () => {
    const perm = await wasteNotifs.requestBrowserPermission();
    if (perm === 'granted') {
      const next: BlynkConfig = {
        ...config,
        notifications: {
          ...config.notifications,
          browserPushEnabled: !config.notifications.browserPushEnabled,
        },
      };
      saveBlynkConfig(next);
      onUpdateConfig(next);
      showSuccess(
        next.notifications.browserPushEnabled ? strings.browserPushEnabled : strings.browserPushLabel,
      );
    } else if (perm === 'denied') {
      showWarning(strings.browserPushBlocked);
    } else if (perm === 'unsupported') {
      showWarning(strings.browserPushUnsupported);
    }
  }, [
    config,
    onUpdateConfig,
    showSuccess,
    showWarning,
    strings.browserPushBlocked,
    strings.browserPushEnabled,
    strings.browserPushLabel,
    strings.browserPushUnsupported,
    wasteNotifs,
  ]);

  const wetFull = telemetry.wetFill >= config.alertThreshold;
  const dryFull = telemetry.dryFill >= config.alertThreshold;

  const fullMessage = useMemo(() => {
    const parts: string[] = [];
    if (wetFull) {
      parts.push(
        config.lang === 'ar'
          ? `سلة الرطب وصلت إلى ${telemetry.wetFill.toFixed(1)}%`
          : `Wet Bin is at ${telemetry.wetFill.toFixed(1)}%`,
      );
    }
    if (dryFull) {
      parts.push(
        config.lang === 'ar'
          ? `سلة الجاف وصلت إلى ${telemetry.dryFill.toFixed(1)}%`
          : `Dry Bin is at ${telemetry.dryFill.toFixed(1)}%`,
      );
    }
    return parts.join(' • ');
  }, [config.lang, dryFull, telemetry.dryFill, telemetry.wetFill, wetFull]);

  const recentLogs = useMemo(() => telemetry.logs.slice(0, 4), [telemetry.logs]);

  const previewChart = useMemo(() => {
    const pts = telemetry.history.length >= 2
      ? telemetry.history.slice(-14)
      : [{ time: '00:00', wet: telemetry.wetFill, dry: telemetry.dryFill }, { time: '00:01', wet: telemetry.wetFill, dry: telemetry.dryFill }];
    const buildPoly = (key: 'wet' | 'dry') =>
      pts.map((p, i) => {
        const x = 6 + (i / (pts.length - 1)) * 228;
        const y = 52 - (Math.max(0, Math.min(100, p[key])) / 100) * 44;
        return { x, y };
      });
    const wet = buildPoly('wet');
    const dry = buildPoly('dry');
    return {
      wetPoints: wet.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' '),
      dryPoints: dry.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' '),
      wetLast: wet[wet.length - 1],
      dryLast: dry[dry.length - 1],
    };
  }, [telemetry.dryFill, telemetry.history, telemetry.wetFill]);

  return (
    <Box sx={{ py: { xs: 2, md: 3 }, minHeight: '100dvh' }}>
      <Container maxWidth={false} sx={{ maxWidth: 1400 }}>
        <Stack spacing={2}>
          <TopControlBar
            strings={strings}
            connectionMode={config.connectionMode}
            deviceOnline={telemetry.deviceOnline}
            apiError={telemetry.apiError}
            lastSyncTime={telemetry.lastSyncTime}
            lang={config.lang}
            unreadNotifications={wasteNotifs.unreadCount}
            hasCriticalNotification={wasteNotifs.hasCriticalUnread}
            onModeChange={handleModeChange}
            onToggleLang={handleToggleLang}
            onOpenNotifications={() => setNotifDrawerOpen(true)}
            onOpenSettings={() => setActivePage('settings')}
          />

          <NavigationRail
            activePage={activePage}
            logCount={telemetry.logs.length}
            strings={strings}
            onSelectPage={setActivePage}
          />

          {telemetry.apiError && (
            <Alert
              severity="error"
              variant="outlined"
              action={
                <Button color="inherit" size="small" onClick={() => setActivePage('settings')}>
                  {strings.settings}
                </Button>
              }
            >
              <AlertTitle sx={{ fontWeight: 700 }}>{strings.apiErrorTitle}</AlertTitle>
              {telemetry.errorMessage}
            </Alert>
          )}

          {(wetFull || dryFull) && (
            <Alert severity="error" variant="outlined">
              <AlertTitle sx={{ fontWeight: 700 }}>{strings.alertFullTitle}</AlertTitle>
              {fullMessage}
            </Alert>
          )}

          {!wetFull && !dryFull && telemetry.systemActive === 0 && (
            <Alert severity="warning" variant="outlined">
              <AlertTitle sx={{ fontWeight: 700 }}>{strings.alertPausedTitle}</AlertTitle>
              {strings.alertPausedDesc}
            </Alert>
          )}

          <PageTransition pageKey={activePage}>
            {activePage === 'overview' && (
              <Stack spacing={2.25}>
                <KpiMetricGrid
                  telemetry={telemetry}
                  pins={config.pins}
                  alertThreshold={config.alertThreshold}
                  strings={strings}
                />

                <Grid container spacing={2.25} alignItems="flex-start">
                  <Grid size={{ xs: 12, lg: 8 }}>
                    <RemoteControlPanel
                      telemetry={telemetry}
                      pins={config.pins}
                      connectionMode={config.connectionMode}
                      alertThreshold={config.alertThreshold}
                      autoSim={autoSim}
                      strings={strings}
                      onTogglePower={actions.togglePower}
                      onChangeMode={actions.setOperatingMode}
                      onChangeServo={actions.setServoPosition}
                      onResetCounters={actions.resetCounters}
                      onSimDrop={actions.simulateDrop}
                      onSimEmpty={actions.simulateEmpty}
                      onToggleAutoSim={setAutoSim}
                    />
                  </Grid>

                  <Grid size={{ xs: 12, lg: 4 }}>
                    <Paper sx={{ p: 2.5, display: 'flex', flexDirection: 'column', gap: 1.75 }}>
                      <Stack direction="row" justifyContent="space-between" alignItems="center">
                        <Typography variant="subtitle1" fontWeight={700}>
                          {strings.logTitle}
                        </Typography>
                        <Button size="small" onClick={() => setActivePage('logs')}>
                          {strings.allFilter}
                        </Button>
                      </Stack>

                      {/* Live Mini Dual-Curve Telemetry Preview */}
                      <Box
                        sx={{
                          p: 1,
                          borderRadius: 1.5,
                          bgcolor: DESIGN_TOKENS.obsidian,
                          border: `1px solid ${DESIGN_TOKENS.hairline}`,
                          '& svg': { width: '100%', height: 60, display: 'block', overflow: 'visible' },
                          '& .mini-ping': { transformBox: 'fill-box', transformOrigin: 'center' },
                          '@media (prefers-reduced-motion: no-preference)': {
                            '& .mini-ping': { animation: `${previewPing} 2.1s ease-out infinite` },
                            '& .mini-ping.dry': { animationDelay: '0.7s' },
                            '& .mini-thresh': { animation: `${previewDash} 1.6s linear infinite` },
                          },
                        }}
                      >
                        <svg viewBox="0 0 240 60" aria-label={strings.chartTitle}>
                          <line
                            x1="4"
                            y1={52 - (config.alertThreshold / 100) * 44}
                            x2="236"
                            y2={52 - (config.alertThreshold / 100) * 44}
                            stroke={DESIGN_TOKENS.ochreWarn}
                            strokeWidth="1"
                            strokeDasharray="4 4"
                            className="mini-thresh"
                            opacity="0.7"
                          />
                          <polyline
                            fill="none"
                            stroke={DESIGN_TOKENS.steelWet}
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            points={previewChart.wetPoints}
                          />
                          <polyline
                            fill="none"
                            stroke={DESIGN_TOKENS.stoneDry}
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            points={previewChart.dryPoints}
                          />
                          <circle cx={previewChart.wetLast.x} cy={previewChart.wetLast.y} r="3" fill={DESIGN_TOKENS.steelWet} className="mini-ping" />
                          <circle cx={previewChart.wetLast.x} cy={previewChart.wetLast.y} r="2.8" fill={DESIGN_TOKENS.steelWet} />
                          <circle cx={previewChart.dryLast.x} cy={previewChart.dryLast.y} r="3" fill={DESIGN_TOKENS.stoneDry} className="mini-ping dry" />
                          <circle cx={previewChart.dryLast.x} cy={previewChart.dryLast.y} r="2.8" fill={DESIGN_TOKENS.stoneDry} />
                        </svg>
                      </Box>

                      {recentLogs.map((entry) => (
                        <Box
                          key={entry.id}
                          sx={{
                            py: 1,
                            borderTop: `1px solid ${DESIGN_TOKENS.hairline}`,
                            display: 'flex',
                            justifyContent: 'space-between',
                            gap: 1,
                          }}
                        >
                          <Typography variant="caption" noWrap title={entry.message}>
                            {entry.message}
                          </Typography>
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{ fontFamily: DESIGN_TOKENS.monoFont, flexShrink: 0 }}
                          >
                            {entry.time}
                          </Typography>
                        </Box>
                      ))}

                      <Button variant="outlined" onClick={() => setActivePage('analytics')}>
                        {strings.navAnalytics}
                      </Button>
                    </Paper>
                  </Grid>
                </Grid>
              </Stack>
            )}

            {activePage === 'analytics' && (
              <SuspenseLoader height={360}>
                <AnalyticsPage
                  telemetry={telemetry}
                  alertThreshold={config.alertThreshold}
                  connectionMode={config.connectionMode}
                  strings={strings}
                  onSimDrop={actions.simulateDrop}
                  onSimEmpty={actions.simulateEmpty}
                />
              </SuspenseLoader>
            )}

            {activePage === 'logs' && (
              <SuspenseLoader height={420}>
                <EventLogPanel
                  logs={telemetry.logs}
                  strings={strings}
                  isDemoMode={config.connectionMode === 'demo'}
                  onClearLogs={actions.clearLogs}
                  onQuickSimulate={handleQuickSimulate}
                />
              </SuspenseLoader>
            )}

            {activePage === 'settings' && (
              <SuspenseLoader height={460}>
                <BlynkSettingsPage
                  config={config}
                  strings={strings}
                  browserPermission={wasteNotifs.browserPermission}
                  onRequestBrowserPermission={wasteNotifs.requestBrowserPermission}
                  onSendTestAlert={wasteNotifs.sendTestNotification}
                  onSave={handleSaveSettings}
                />
              </SuspenseLoader>
            )}
          </PageTransition>
        </Stack>
      </Container>

      <NotificationCenterDrawer
        open={notifDrawerOpen}
        lang={config.lang}
        strings={strings}
        notifications={wasteNotifs.notifications}
        unreadCount={wasteNotifs.unreadCount}
        browserPermission={wasteNotifs.browserPermission}
        browserPushEnabled={config.notifications.browserPushEnabled}
        soundEnabled={config.notifications.soundEnabled}
        onClose={() => setNotifDrawerOpen(false)}
        onMarkRead={wasteNotifs.markAsRead}
        onMarkAllRead={wasteNotifs.markAllAsRead}
        onDismiss={wasteNotifs.dismissNotification}
        onClearAll={wasteNotifs.clearAll}
        onToggleSound={handleToggleSound}
        onEnableBrowserPush={() => void handleEnableBrowserPush()}
        onSendTestAlert={wasteNotifs.sendTestNotification}
      />
    </Box>
  );
};

export default SmartWasteDashboard;
