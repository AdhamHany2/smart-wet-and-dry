import { useCallback } from 'react';
import { useMutation, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { useMuiSnackbar } from '@/hooks/useMuiSnackbar';
import { smartWasteApi } from '~features/smart-waste/api/smartWasteApi';
import type {
  BlynkConfig,
  OperatingMode,
  ServoPosition,
  WasteTelemetry,
} from '~features/smart-waste/types';

export const TELEMETRY_QUERY_KEY = 'smart-waste-telemetry';

export function useSmartWasteTelemetry(config: BlynkConfig) {
  return useSuspenseQuery<WasteTelemetry>({
    queryKey: [TELEMETRY_QUERY_KEY, config.connectionMode, config.server, config.authToken],
    queryFn: () => smartWasteApi.getTelemetry(config),
    refetchInterval: config.connectionMode === 'live' ? config.pollInterval : false,
  });
}

export function useSmartWasteActions(config: BlynkConfig) {
  const queryClient = useQueryClient();
  const { showError, showInfo, showSuccess, showWarning } = useMuiSnackbar();

  const queryKey = [TELEMETRY_QUERY_KEY, config.connectionMode, config.server, config.authToken];

  const syncCache = useCallback(
    (next: WasteTelemetry) => {
      queryClient.setQueryData<WasteTelemetry>(queryKey, next);
    },
    [queryClient, queryKey],
  );

  const togglePowerMutation = useMutation({
    mutationFn: () => smartWasteApi.togglePower(config),
    onSuccess: (next) => {
      syncCache(next);
      showInfo(
        next.systemActive === 1
          ? config.lang === 'ar'
            ? 'تم تشغيل نظام الفرز'
            : 'Sorting system activated'
          : config.lang === 'ar'
            ? 'تم إيقاف النظام مؤقتاً'
            : 'Sorting system paused',
      );
    },
    onError: (err: Error) => showError(err.message),
  });

  const setModeMutation = useMutation({
    mutationFn: (mode: OperatingMode) => smartWasteApi.setOperatingMode(config, mode),
    onSuccess: (next) => syncCache(next),
    onError: (err: Error) => showError(err.message),
  });

  const setServoMutation = useMutation({
    mutationFn: (pos: ServoPosition) => smartWasteApi.setServoPosition(config, pos),
    onSuccess: (next) => syncCache(next),
    onError: (err: Error) => showError(err.message),
  });

  const resetCountersMutation = useMutation({
    mutationFn: () => smartWasteApi.resetCounters(config),
    onSuccess: (next) => {
      syncCache(next);
      showSuccess(config.lang === 'ar' ? 'تم تصفير العدادات' : 'Counters reset');
    },
    onError: (err: Error) => showError(err.message),
  });

  const simulateDrop = useCallback(
    (type: 'wet' | 'dry') => {
      const next = smartWasteApi.simulateDrop(type, config.lang);
      syncCache(next);
      if (next.systemActive === 0) {
        showWarning(config.lang === 'ar' ? 'النظام متوقف مؤقتاً' : 'System is paused');
        return;
      }
      setTimeout(() => {
        syncCache(smartWasteApi.returnFlapToCenter());
      }, 1350);
    },
    [config.lang, showWarning, syncCache],
  );

  const simulateEmpty = useCallback(() => {
    const next = smartWasteApi.simulateEmptyBins(config.lang);
    syncCache(next);
    showSuccess(config.lang === 'ar' ? 'تم تفريغ السلال' : 'Bins emptied');
  }, [config.lang, showSuccess, syncCache]);

  const clearLogs = useCallback(() => {
    syncCache(smartWasteApi.clearLogs());
  }, [syncCache]);

  const pushLog = useCallback(
    (type: 'INFO' | 'CMD' | 'ALERT' | 'API', message: string) => {
      syncCache(smartWasteApi.pushClientLog(type, message));
    },
    [syncCache],
  );

  return {
    togglePower: () => togglePowerMutation.mutate(),
    setOperatingMode: (mode: OperatingMode) => setModeMutation.mutate(mode),
    setServoPosition: (pos: ServoPosition) => setServoMutation.mutate(pos),
    resetCounters: () => resetCountersMutation.mutate(),
    simulateDrop,
    simulateEmpty,
    clearLogs,
    pushLog,
  };
}
