export type {
  BlynkConfig,
  ConnectionMode,
  EventLogItem,
  HistoryPoint,
  LangCode,
  LogCategory,
  OperatingMode,
  ServoPosition,
  SmartWastePreset,
  SystemPower,
  VirtualPinMap,
  WasteTelemetry,
  WasteType,
} from '~types/blynk';

export type LogFilter = 'ALL' | 'INFO' | 'CMD' | 'ALERT' | 'API';
export type DashboardPage = 'overview' | 'analytics' | 'logs' | 'settings';
