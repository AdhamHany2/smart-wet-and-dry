export type {
  BlynkConfig,
  ConnectionMode,
  DashboardNotification,
  EventLogItem,
  HistoryPoint,
  LangCode,
  LogCategory,
  NotificationCategory,
  NotificationPreferences,
  NotificationSeverity,
  OperatingMode,
  ServoPosition,
  SmartWastePreset,
  SystemPower,
  VirtualPinMap,
  WasteTelemetry,
  WasteType,
} from '~types/blynk';

export type LogFilter = 'ALL' | 'INFO' | 'CMD' | 'ALERT' | 'API';
export type NotificationFilter = 'ALL' | 'CRITICAL' | 'WARNING' | 'SYSTEM';
export type DashboardPage = 'overview' | 'analytics' | 'logs' | 'settings';
