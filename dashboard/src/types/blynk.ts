export type ConnectionMode = 'demo' | 'usb' | 'live';
export type LangCode = 'ar' | 'en';
export type OperatingMode = 0 | 1; // 0 = Auto, 1 = Manual
export type ServoPosition = 0 | 1 | 2; // 0 = Center, 1 = Wet, 2 = Dry
export type SystemPower = 0 | 1; // 1 = Active, 0 = Paused
export type LogCategory = 'INFO' | 'CMD' | 'ALERT' | 'API';
export type WasteType = 'Wet' | 'Dry' | 'Idle';
export type NotificationSeverity = 'error' | 'warning' | 'success' | 'info';
export type NotificationCategory = 'capacity' | 'connection' | 'system';

export interface NotificationPreferences {
  browserPushEnabled: boolean;
  soundEnabled: boolean;
  notifyNearFull: boolean;
  notifyOnConnectionChange: boolean;
}

export interface DashboardNotification {
  id: string;
  severity: NotificationSeverity;
  category: NotificationCategory;
  title: string;
  message: string;
  time: string;
  read: boolean;
}

export interface VirtualPinMap {
  wetFill: string;
  dryFill: string;
  moisture: string;
  lastType: string;
  mode: string;
  servoPos: string;
  systemActive: string;
  wetCount: string;
  dryCount: string;
  reset: string;
}

export interface BlynkConfig {
  authToken: string;
  server: string;
  pollInterval: number;
  alertThreshold: number;
  connectionMode: ConnectionMode;
  lang: LangCode;
  pins: VirtualPinMap;
  notifications: NotificationPreferences;
}

export interface HistoryPoint {
  time: string;
  wet: number;
  dry: number;
}

export interface EventLogItem {
  id: string;
  type: LogCategory;
  message: string;
  time: string;
}

export interface WasteTelemetry {
  wetFill: number;
  dryFill: number;
  moisture: number;
  lastType: WasteType | string;
  mode: OperatingMode;
  servoPos: ServoPosition;
  systemActive: SystemPower;
  wetCount: number;
  dryCount: number;
  deviceOnline: boolean;
  apiError: boolean;
  errorMessage: string | null;
  lastSyncTime: string;
  history: HistoryPoint[];
  logs: EventLogItem[];
  lastDropTrigger: {
    seq: number;
    type: 'wet' | 'dry' | null;
  };
}

export interface SmartWastePreset {
  authToken?: string;
  server?: string;
  pollInterval?: number;
  alertThreshold?: number;
  pins?: Partial<VirtualPinMap>;
}

declare global {
  interface Window {
    SMART_WASTE_PRESET?: SmartWastePreset;
  }
}
