import { webSerialClient } from '~features/smart-waste/api/webSerialClient';
import type {
  BlynkConfig,
  EventLogItem,
  HistoryPoint,
  LogCategory,
  NotificationPreferences,
  OperatingMode,
  ServoPosition,
  SystemPower,
  VirtualPinMap,
  WasteTelemetry,
} from '~features/smart-waste/types';

export const STORAGE_KEY = 'smart_waste_blynk_cfg_v1';

export const DEFAULT_PINS: VirtualPinMap = {
  wetFill: 'V0',
  dryFill: 'V1',
  moisture: 'V2',
  lastType: 'V3',
  mode: 'V4',
  servoPos: 'V5',
  systemActive: 'V6',
  wetCount: 'V7',
  dryCount: 'V8',
  reset: 'V9',
};

export const DEFAULT_NOTIFICATION_PREFS: NotificationPreferences = {
  browserPushEnabled: false,
  soundEnabled: true,
  notifyNearFull: true,
  notifyOnConnectionChange: true,
};

export const DEFAULT_CONFIG: BlynkConfig = {
  authToken: '',
  server: 'blynk.cloud',
  pollInterval: 3000,
  alertThreshold: 85,
  connectionMode: 'demo',
  lang: 'ar',
  pins: { ...DEFAULT_PINS },
  notifications: { ...DEFAULT_NOTIFICATION_PREFS },
};

function formatTime(date = new Date()): string {
  return date.toLocaleTimeString('en-GB', { hour12: false });
}

function clampPct(val: unknown): number {
  const n = Number(val);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(100, Math.round(n * 10) / 10));
}

function normalizePin(pin: string): string {
  return pin.trim().toLowerCase();
}

function blynkBaseUrl(server: string): string {
  return `https://${server.trim()}/external/api`;
}

function buildOrganicHistory(): HistoryPoint[] {
  const now = Date.now();
  const samples = [
    { wet: 24.8, dry: 33.4 },
    { wet: 29.1, dry: 38.9 },
    { wet: 33.7, dry: 44.2 },
    { wet: 37.9, dry: 51.8 },
    { wet: 41.6, dry: 57.3 },
  ];
  return samples.map((pt, idx) => ({
    time: formatTime(new Date(now - (samples.length - 1 - idx) * 180_000)),
    wet: pt.wet,
    dry: pt.dry,
  }));
}

let dropSequence = 0;

let telemetryStore: WasteTelemetry = {
  wetFill: 41.6,
  dryFill: 57.3,
  moisture: 23.8,
  lastType: 'Dry',
  mode: 0,
  servoPos: 0,
  systemActive: 1,
  wetCount: 19,
  dryCount: 27,
  deviceOnline: false,
  apiError: false,
  errorMessage: null,
  lastSyncTime: formatTime(),
  history: buildOrganicHistory(),
  logs: [
    {
      id: 'boot-2',
      type: 'INFO',
      message: 'Dry parcel routed (Moisture 23.8%) -> Dry chamber',
      time: formatTime(new Date(Date.now() - 42_000)),
    },
    {
      id: 'boot-1',
      type: 'INFO',
      message: 'Segregator telemetry initialized (Demo channel)',
      time: formatTime(new Date(Date.now() - 180_000)),
    },
  ],
  lastDropTrigger: {
    seq: 0,
    type: null,
  },
};

function appendLog(type: LogCategory, message: string): EventLogItem[] {
  const item: EventLogItem = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    type,
    message,
    time: formatTime(),
  };
  return [item, ...telemetryStore.logs].slice(0, 50);
}

function appendHistory(wet: number, dry: number): HistoryPoint[] {
  return [...telemetryStore.history, { time: formatTime(), wet, dry }].slice(-20);
}

export function loadBlynkConfig(): BlynkConfig {
  const preset = window.SMART_WASTE_PRESET ?? {};
  let stored: Partial<BlynkConfig> | null = null;

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) stored = JSON.parse(raw) as Partial<BlynkConfig>;
  } catch {
    stored = null;
  }

  const merged: BlynkConfig = {
    ...DEFAULT_CONFIG,
    ...preset,
    ...(stored ?? {}),
    pins: {
      ...DEFAULT_PINS,
      ...(preset.pins ?? {}),
      ...(stored?.pins ?? {}),
    },
    notifications: {
      ...DEFAULT_NOTIFICATION_PREFS,
      ...(stored?.notifications ?? {}),
    },
  };

  const hasPresetToken = Boolean(preset.authToken && preset.authToken.trim());
  const hasStoredOverride = Boolean(stored && (stored.authToken || stored.connectionMode));
  if (hasPresetToken && !hasStoredOverride) {
    merged.connectionMode = 'live';
  }

  try {
    const params = new URLSearchParams(window.location.search);
    const urlToken = (params.get('token') ?? '').trim();
    const urlServer = (params.get('server') ?? '').trim();
    if (urlServer) merged.server = urlServer;
    if (urlToken) {
      merged.authToken = urlToken;
      if (!stored || stored.authToken !== urlToken || !stored.connectionMode) {
        merged.connectionMode = 'live';
      }
    }
  } catch {
    // Ignore URL query errors
  }

  return merged;
}

export function saveBlynkConfig(cfg: BlynkConfig): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
}

export async function checkHardwareConnected(server: string, token: string): Promise<boolean> {
  const url = `${blynkBaseUrl(server)}/isHardwareConnected?token=${encodeURIComponent(token.trim())}`;
  const res = await fetch(url);
  const text = (await res.text()).trim();
  if (!res.ok) {
    throw new Error(text || `HTTP ${res.status}`);
  }
  return text === 'true';
}

async function updateBlynkPin(
  cfg: BlynkConfig,
  pinKey: keyof VirtualPinMap,
  value: number | string,
): Promise<void> {
  if (cfg.connectionMode !== 'live' || !cfg.authToken.trim()) return;
  const pin = normalizePin(cfg.pins[pinKey]);
  const url = `${blynkBaseUrl(cfg.server)}/update?token=${encodeURIComponent(cfg.authToken.trim())}&${pin}=${encodeURIComponent(String(value))}`;
  const res = await fetch(url);
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `HTTP ${res.status}`);
  }
}

export const smartWasteApi = {
  async getTelemetry(cfg: BlynkConfig): Promise<WasteTelemetry> {
    if (cfg.connectionMode !== 'live' || !cfg.authToken.trim()) {
      return { ...telemetryStore };
    }

    const p = cfg.pins;
    const keys = [
      p.wetFill,
      p.dryFill,
      p.moisture,
      p.lastType,
      p.mode,
      p.servoPos,
      p.systemActive,
      p.wetCount,
      p.dryCount,
    ];
    const query = keys.map(normalizePin).filter(Boolean).join('&');
    const url = `${blynkBaseUrl(cfg.server)}/get?token=${encodeURIComponent(cfg.authToken.trim())}&${query}`;

    try {
      const [online, dataRes] = await Promise.all([
        checkHardwareConnected(cfg.server, cfg.authToken).catch(() => false),
        fetch(url),
      ]);

      if (!dataRes.ok) {
        const errText = await dataRes.text();
        throw new Error(errText || `HTTP ${dataRes.status}`);
      }

      const raw = (await dataRes.json()) as Record<string, unknown>;
      const map: Record<string, unknown> = {};
      Object.keys(raw).forEach((k) => {
        map[k.toLowerCase()] = raw[k];
      });

      const readPin = (pin: string, fallback: unknown): unknown => {
        const key = normalizePin(pin);
        const val = map[key];
        return val !== undefined && val !== null ? val : fallback;
      };

      const wetFill = clampPct(readPin(p.wetFill, telemetryStore.wetFill));
      const dryFill = clampPct(readPin(p.dryFill, telemetryStore.dryFill));
      const moisture = clampPct(readPin(p.moisture, telemetryStore.moisture));
      const lastType = String(readPin(p.lastType, telemetryStore.lastType));
      const mode: OperatingMode = Number(readPin(p.mode, telemetryStore.mode)) === 1 ? 1 : 0;
      const rawServo = Number(readPin(p.servoPos, telemetryStore.servoPos));
      const servoPos: ServoPosition = rawServo === 1 ? 1 : rawServo === 2 ? 2 : 0;
      const systemActive: SystemPower = Number(readPin(p.systemActive, telemetryStore.systemActive)) === 0 ? 0 : 1;
      const wetCount = Math.max(0, Number(readPin(p.wetCount, telemetryStore.wetCount)) || 0);
      const dryCount = Math.max(0, Number(readPin(p.dryCount, telemetryStore.dryCount)) || 0);

      let lastDropTrigger = telemetryStore.lastDropTrigger;
      if (wetCount > telemetryStore.wetCount) {
        dropSequence += 1;
        lastDropTrigger = { seq: dropSequence, type: 'wet' };
      } else if (dryCount > telemetryStore.dryCount) {
        dropSequence += 1;
        lastDropTrigger = { seq: dropSequence, type: 'dry' };
      }

      telemetryStore = {
        ...telemetryStore,
        wetFill,
        dryFill,
        moisture,
        lastType,
        mode,
        servoPos,
        systemActive,
        wetCount,
        dryCount,
        deviceOnline: online,
        apiError: false,
        errorMessage: null,
        lastSyncTime: formatTime(),
        history: appendHistory(wetFill, dryFill),
        lastDropTrigger,
      };

      return { ...telemetryStore };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Blynk request failed';
      telemetryStore = {
        ...telemetryStore,
        apiError: true,
        errorMessage: msg,
        logs: appendLog('API', `Blynk Sync Error: ${msg}`),
      };
      return { ...telemetryStore };
    }
  },

  async togglePower(cfg: BlynkConfig): Promise<WasteTelemetry> {
    const next: SystemPower = telemetryStore.systemActive === 1 ? 0 : 1;
    telemetryStore = {
      ...telemetryStore,
      systemActive: next,
      lastSyncTime: formatTime(),
      logs: appendLog('CMD', next === 1 ? 'System Activated (V6=1)' : 'System Paused (V6=0)'),
    };
    if (cfg.connectionMode === 'usb') {
      await webSerialClient.sendCommand(`POWER:${next}`);
    } else {
      await updateBlynkPin(cfg, 'systemActive', next);
    }
    return { ...telemetryStore };
  },

  async setOperatingMode(cfg: BlynkConfig, mode: OperatingMode): Promise<WasteTelemetry> {
    const servoPos: ServoPosition = mode === 0 ? 0 : telemetryStore.servoPos;
    telemetryStore = {
      ...telemetryStore,
      mode,
      servoPos,
      lastSyncTime: formatTime(),
      logs: appendLog('CMD', mode === 1 ? 'Switched to Manual Mode (V4=1)' : 'Switched to Auto Mode (V4=0)'),
    };
    if (cfg.connectionMode === 'usb') {
      await webSerialClient.sendCommand(`MODE:${mode}`);
    } else {
      await updateBlynkPin(cfg, 'mode', mode);
      if (mode === 0) {
        await updateBlynkPin(cfg, 'servoPos', 0);
      }
    }
    return { ...telemetryStore };
  },

  async setServoPosition(cfg: BlynkConfig, pos: ServoPosition): Promise<WasteTelemetry> {
    let logs = telemetryStore.logs;
    if (telemetryStore.mode === 0) {
      logs = appendLog('INFO', 'Auto-switched to Manual Mode for servo control (V4=1)');
      if (cfg.connectionMode !== 'usb') {
        await updateBlynkPin(cfg, 'mode', 1);
      }
    }
    const label = pos === 1 ? 'Wet (30 deg)' : pos === 2 ? 'Dry (150 deg)' : 'Neutral (90 deg)';
    telemetryStore = {
      ...telemetryStore,
      mode: 1,
      servoPos: pos,
      lastSyncTime: formatTime(),
      logs: [
        { id: `${Date.now()}-srv`, type: 'CMD' as const, message: `Servo -> ${label} (V5=${pos})`, time: formatTime() },
        ...logs,
      ].slice(0, 50),
    };
    if (cfg.connectionMode === 'usb') {
      await webSerialClient.sendCommand(`SERVO:${pos}`);
    } else {
      await updateBlynkPin(cfg, 'servoPos', pos);
    }
    return { ...telemetryStore };
  },

  async resetCounters(cfg: BlynkConfig): Promise<WasteTelemetry> {
    telemetryStore = {
      ...telemetryStore,
      wetCount: 0,
      dryCount: 0,
      lastSyncTime: formatTime(),
      logs: appendLog('CMD', 'Counters Reset Triggered (V9=1)'),
    };
    if (cfg.connectionMode === 'usb') {
      await webSerialClient.sendCommand('RESET:1');
    } else {
      await updateBlynkPin(cfg, 'reset', 1);
    }
    return { ...telemetryStore };
  },

  ingestUsbTelemetry(jsonLine: string): WasteTelemetry | null {
    if (!jsonLine.startsWith('{')) return null;
    try {
      const parsed = JSON.parse(jsonLine) as Record<string, unknown>;
      const wetFill = clampPct(parsed.wetFill ?? telemetryStore.wetFill);
      const dryFill = clampPct(parsed.dryFill ?? telemetryStore.dryFill);
      const moisture = clampPct(parsed.moisture ?? telemetryStore.moisture);
      const lastType = String(parsed.lastType ?? telemetryStore.lastType);
      const mode: OperatingMode = Number(parsed.mode) === 1 ? 1 : 0;
      const rawServo = Number(parsed.servoPos);
      const servoPos: ServoPosition = rawServo === 1 ? 1 : rawServo === 2 ? 2 : 0;
      const systemActive: SystemPower = Number(parsed.systemActive) === 0 ? 0 : 1;
      const wetCount = Math.max(0, Number(parsed.wetCount ?? telemetryStore.wetCount) || 0);
      const dryCount = Math.max(0, Number(parsed.dryCount ?? telemetryStore.dryCount) || 0);

      let lastDropTrigger = telemetryStore.lastDropTrigger;
      let logs = telemetryStore.logs;
      if (wetCount > telemetryStore.wetCount) {
        dropSequence += 1;
        lastDropTrigger = { seq: dropSequence, type: 'wet' };
        logs = appendLog('INFO', `USB: Wet parcel sorted (Moisture ${moisture}%)`);
      } else if (dryCount > telemetryStore.dryCount) {
        dropSequence += 1;
        lastDropTrigger = { seq: dropSequence, type: 'dry' };
        logs = appendLog('INFO', `USB: Dry parcel sorted (Moisture ${moisture}%)`);
      }

      telemetryStore = {
        ...telemetryStore,
        wetFill,
        dryFill,
        moisture,
        lastType,
        mode,
        servoPos,
        systemActive,
        wetCount,
        dryCount,
        deviceOnline: true,
        apiError: false,
        errorMessage: null,
        lastSyncTime: formatTime(),
        history: appendHistory(wetFill, dryFill),
        logs,
        lastDropTrigger,
      };
      return { ...telemetryStore };
    } catch {
      return null;
    }
  },

  setUsbConnected(connected: boolean, errorMsg: string | null = null): WasteTelemetry {
    telemetryStore = {
      ...telemetryStore,
      deviceOnline: connected,
      apiError: Boolean(errorMsg),
      errorMessage: errorMsg,
      lastSyncTime: formatTime(),
      logs: appendLog(
        errorMsg ? 'API' : 'INFO',
        errorMsg ? `USB Error: ${errorMsg}` : connected ? 'Arduino Uno connected via USB Serial' : 'USB Serial disconnected',
      ),
    };
    return { ...telemetryStore };
  },

  simulateDrop(type: 'wet' | 'dry', lang: 'ar' | 'en'): WasteTelemetry {
    if (telemetryStore.systemActive === 0) {
      telemetryStore = {
        ...telemetryStore,
        logs: appendLog(
          'ALERT',
          lang === 'ar' ? 'النظام متوقف مؤقتاً! شغّل النظام أولاً.' : 'System is paused! Activate it first.',
        ),
      };
      return { ...telemetryStore };
    }

    dropSequence += 1;

    if (type === 'wet') {
      const moisture = Math.round((71.4 + Math.random() * 23.2) * 10) / 10;
      const wetFill = clampPct(telemetryStore.wetFill + 6.4 + Math.random() * 4.8);
      telemetryStore = {
        ...telemetryStore,
        moisture,
        lastType: 'Wet',
        servoPos: 1,
        wetCount: telemetryStore.wetCount + 1,
        wetFill,
        lastSyncTime: formatTime(),
        history: appendHistory(wetFill, telemetryStore.dryFill),
        logs: appendLog('INFO', `Wet parcel routed (Moisture ${moisture}%) -> Wet chamber`),
        lastDropTrigger: { seq: dropSequence, type: 'wet' },
      };
    } else {
      const moisture = Math.round((11.2 + Math.random() * 17.5) * 10) / 10;
      const dryFill = clampPct(telemetryStore.dryFill + 5.8 + Math.random() * 4.4);
      telemetryStore = {
        ...telemetryStore,
        moisture,
        lastType: 'Dry',
        servoPos: 2,
        dryCount: telemetryStore.dryCount + 1,
        dryFill,
        lastSyncTime: formatTime(),
        history: appendHistory(telemetryStore.wetFill, dryFill),
        logs: appendLog('INFO', `Dry parcel routed (Moisture ${moisture}%) -> Dry chamber`),
        lastDropTrigger: { seq: dropSequence, type: 'dry' },
      };
    }

    return { ...telemetryStore };
  },

  returnFlapToCenter(): WasteTelemetry {
    if (telemetryStore.mode === 0) {
      telemetryStore = { ...telemetryStore, servoPos: 0 };
    }
    return { ...telemetryStore };
  },

  simulateEmptyBins(lang: 'ar' | 'en'): WasteTelemetry {
    telemetryStore = {
      ...telemetryStore,
      wetFill: 3.2,
      dryFill: 4.1,
      moisture: 14.6,
      lastType: 'Idle',
      servoPos: 0,
      lastSyncTime: formatTime(),
      history: appendHistory(3.2, 4.1),
      logs: appendLog('INFO', lang === 'ar' ? 'تم تفريغ السلال بنجاح' : 'Bins emptied successfully'),
    };
    return { ...telemetryStore };
  },

  clearLogs(): WasteTelemetry {
    telemetryStore = { ...telemetryStore, logs: [] };
    return { ...telemetryStore };
  },

  pushClientLog(type: LogCategory, message: string): WasteTelemetry {
    telemetryStore = { ...telemetryStore, logs: appendLog(type, message) };
    return { ...telemetryStore };
  },
};
