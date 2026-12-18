import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useMuiSnackbar } from '@/hooks/useMuiSnackbar';
import { I18N } from '~features/smart-waste/helpers/i18n';
import {
  dispatchBrowserNotification,
  getBrowserNotificationPermission,
  playAlertChime,
  requestBrowserNotificationPermission,
  type BrowserNotificationPermissionState,
} from '~features/smart-waste/helpers/notifications';
import type {
  BlynkConfig,
  ConnectionMode,
  DashboardNotification,
  NotificationCategory,
  NotificationSeverity,
  WasteTelemetry,
} from '~features/smart-waste/types';

interface NotificationTracker {
  wetFullTriggered: boolean;
  dryFullTriggered: boolean;
  wetNearTriggered: boolean;
  dryNearTriggered: boolean;
  wetWasElevated: boolean;
  dryWasElevated: boolean;
  prevOnline: boolean | null;
  prevApiError: boolean | null;
  prevSystemActive: number | null;
  prevMode: ConnectionMode | null;
}

const MAX_NOTIFICATIONS = 40;

function formatClock(date = new Date()): string {
  return date.toLocaleTimeString('en-GB', { hour12: false });
}

export function useWasteNotifications(telemetry: WasteTelemetry, config: BlynkConfig) {
  const { showError, showInfo, showSuccess, showWarning } = useMuiSnackbar();
  const [notifications, setNotifications] = useState<DashboardNotification[]>([]);
  const [browserPermission, setBrowserPermission] = useState<BrowserNotificationPermissionState>(() =>
    getBrowserNotificationPermission(),
  );

  const strings = useMemo(() => I18N[config.lang], [config.lang]);

  const trackerRef = useRef<NotificationTracker>({
    wetFullTriggered: false,
    dryFullTriggered: false,
    wetNearTriggered: false,
    dryNearTriggered: false,
    wetWasElevated: false,
    dryWasElevated: false,
    prevOnline: null,
    prevApiError: null,
    prevSystemActive: null,
    prevMode: null,
  });

  const emitNotification = useCallback(
    (
      severity: NotificationSeverity,
      category: NotificationCategory,
      title: string,
      message: string,
      tag?: string,
    ) => {
      const entry: DashboardNotification = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        severity,
        category,
        title,
        message,
        time: formatClock(),
        read: false,
      };

      setNotifications((prev) => [entry, ...prev].slice(0, MAX_NOTIFICATIONS));

      if (severity === 'error') showError(`${title}: ${message}`);
      else if (severity === 'warning') showWarning(`${title}: ${message}`);
      else if (severity === 'success') showSuccess(`${title}: ${message}`);
      else showInfo(`${title}: ${message}`);

      if (config.notifications.soundEnabled) {
        playAlertChime(severity);
      }
      if (config.notifications.browserPushEnabled) {
        dispatchBrowserNotification(title, message, tag);
      }
    },
    [
      config.notifications.browserPushEnabled,
      config.notifications.soundEnabled,
      showError,
      showInfo,
      showSuccess,
      showWarning,
    ],
  );

  useEffect(() => {
    const t = trackerRef.current;
    const threshold = config.alertThreshold;
    const nearThreshold = Math.max(50, threshold - 15);
    const { wetFill, dryFill, deviceOnline, apiError, errorMessage, systemActive } = telemetry;

    // Reset connection baselines when switching between demo / usb / live
    if (t.prevMode !== config.connectionMode) {
      t.prevMode = config.connectionMode;
      t.prevOnline = null;
      t.prevApiError = null;
    }

    // 1. Wet bin capacity transitions with hysteresis
    if (wetFill >= threshold) {
      t.wetWasElevated = true;
      if (!t.wetFullTriggered) {
        t.wetFullTriggered = true;
        t.wetNearTriggered = true;
        emitNotification(
          'error',
          'capacity',
          strings.notifWetFullTitle,
          config.lang === 'ar'
            ? `وصلت سلة الرطب إلى ${wetFill.toFixed(1)}% (العتبة ${threshold}%). يرجى التفريغ.`
            : `Wet chamber reached ${wetFill.toFixed(1)}% (threshold ${threshold}%). Empty soon.`,
          'wet-bin-full',
        );
      }
    } else {
      if (wetFill < threshold - 10) {
        t.wetFullTriggered = false;
      }
      if (wetFill >= nearThreshold) {
        t.wetWasElevated = true;
        if (config.notifications.notifyNearFull && !t.wetNearTriggered) {
          t.wetNearTriggered = true;
          emitNotification(
            'warning',
            'capacity',
            strings.notifWetNearTitle,
            config.lang === 'ar'
              ? `سلة الرطب عند ${wetFill.toFixed(1)}% واقتربت من حد التنبيه (${threshold}%).`
              : `Wet chamber is at ${wetFill.toFixed(1)}%, approaching ${threshold}% threshold.`,
            'wet-bin-near',
          );
        }
      } else if (wetFill < nearThreshold - 10) {
        t.wetNearTriggered = false;
      }

      if (t.wetWasElevated && wetFill <= 25) {
        t.wetWasElevated = false;
        emitNotification(
          'success',
          'capacity',
          strings.notifEmptiedTitle,
          `${strings.wetBinTitle}: ${strings.notifEmptiedBody}`,
          'wet-bin-emptied',
        );
      }
    }

    // 2. Dry bin capacity transitions with hysteresis
    if (dryFill >= threshold) {
      t.dryWasElevated = true;
      if (!t.dryFullTriggered) {
        t.dryFullTriggered = true;
        t.dryNearTriggered = true;
        emitNotification(
          'error',
          'capacity',
          strings.notifDryFullTitle,
          config.lang === 'ar'
            ? `وصلت سلة الجاف إلى ${dryFill.toFixed(1)}% (العتبة ${threshold}%). يرجى التفريغ.`
            : `Dry chamber reached ${dryFill.toFixed(1)}% (threshold ${threshold}%). Empty soon.`,
          'dry-bin-full',
        );
      }
    } else {
      if (dryFill < threshold - 10) {
        t.dryFullTriggered = false;
      }
      if (dryFill >= nearThreshold) {
        t.dryWasElevated = true;
        if (config.notifications.notifyNearFull && !t.dryNearTriggered) {
          t.dryNearTriggered = true;
          emitNotification(
            'warning',
            'capacity',
            strings.notifDryNearTitle,
            config.lang === 'ar'
              ? `سلة الجاف عند ${dryFill.toFixed(1)}% واقتربت من حد التنبيه (${threshold}%).`
              : `Dry chamber is at ${dryFill.toFixed(1)}%, approaching ${threshold}% threshold.`,
            'dry-bin-near',
          );
        }
      } else if (dryFill < nearThreshold - 10) {
        t.dryNearTriggered = false;
      }

      if (t.dryWasElevated && dryFill <= 25) {
        t.dryWasElevated = false;
        emitNotification(
          'success',
          'capacity',
          strings.notifEmptiedTitle,
          `${strings.dryBinTitle}: ${strings.notifEmptiedBody}`,
          'dry-bin-emptied',
        );
      }
    }

    // 3. Hardware link & API sync state transitions (live / usb only)
    if (config.connectionMode !== 'demo' && config.notifications.notifyOnConnectionChange) {
      if (t.prevApiError !== null && apiError && !t.prevApiError) {
        emitNotification(
          'error',
          'connection',
          strings.notifApiErrorTitle,
          errorMessage ?? strings.apiErrorTitle,
          'api-sync-error',
        );
      }
      t.prevApiError = apiError;

      if (t.prevOnline !== null && t.prevOnline !== deviceOnline) {
        if (!deviceOnline) {
          emitNotification(
            'warning',
            'connection',
            strings.notifDeviceOfflineTitle,
            strings.notifDeviceOfflineBody,
            'hardware-offline',
          );
        } else {
          emitNotification(
            'success',
            'connection',
            strings.notifDeviceOnlineTitle,
            strings.notifDeviceOnlineBody,
            'hardware-online',
          );
        }
      }
      t.prevOnline = deviceOnline;
    }

    // 4. System pause edge detection
    if (t.prevSystemActive !== null && t.prevSystemActive === 1 && systemActive === 0) {
      emitNotification(
        'warning',
        'system',
        strings.notifSystemPausedTitle,
        strings.notifSystemPausedBody,
        'system-paused',
      );
    }
    t.prevSystemActive = systemActive;
  }, [
    config.alertThreshold,
    config.connectionMode,
    config.lang,
    config.notifications.notifyNearFull,
    config.notifications.notifyOnConnectionChange,
    emitNotification,
    strings,
    telemetry,
  ]);

  const unreadCount = useMemo(
    () => notifications.reduce((acc, item) => (item.read ? acc : acc + 1), 0),
    [notifications],
  );

  const hasCriticalUnread = useMemo(
    () => notifications.some((item) => !item.read && item.severity === 'error'),
    [notifications],
  );

  const markAsRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const markAllAsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const dismissNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const clearAll = useCallback(() => {
    setNotifications([]);
  }, []);

  const requestBrowserPermission = useCallback(async () => {
    const perm = await requestBrowserNotificationPermission();
    setBrowserPermission(perm);
    return perm;
  }, []);

  const sendTestNotification = useCallback(() => {
    emitNotification('info', 'system', strings.testAlertTitle, strings.testAlertBody, 'test-alert');
  }, [emitNotification, strings.testAlertBody, strings.testAlertTitle]);

  return {
    notifications,
    unreadCount,
    hasCriticalUnread,
    browserPermission,
    requestBrowserPermission,
    markAsRead,
    markAllAsRead,
    dismissNotification,
    clearAll,
    sendTestNotification,
  };
}
