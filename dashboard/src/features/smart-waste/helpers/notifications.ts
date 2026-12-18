import type { NotificationSeverity } from '~features/smart-waste/types';

export type BrowserNotificationPermissionState =
  | 'granted'
  | 'denied'
  | 'default'
  | 'unsupported';

interface WindowWithWebkitAudio extends Window {
  webkitAudioContext?: typeof AudioContext;
}

export function getBrowserNotificationPermission(): BrowserNotificationPermissionState {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return window.Notification.permission;
}

export async function requestBrowserNotificationPermission(): Promise<BrowserNotificationPermissionState> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  try {
    return await window.Notification.requestPermission();
  } catch {
    return window.Notification.permission;
  }
}

export function dispatchBrowserNotification(title: string, body: string, tag?: string): void {
  if (typeof window === 'undefined' || !('Notification' in window)) return;
  if (window.Notification.permission !== 'granted') return;
  try {
    new window.Notification(title, {
      body,
      tag,
      silent: false,
    });
  } catch {
    // Ignore browser notification sandbox errors (e.g. insecure origin or blocked worker)
  }
}

const CHIME_SEQUENCES: Record<NotificationSeverity, number[]> = {
  error: [880, 660, 880],
  warning: [660, 520],
  success: [520, 780],
  info: [587],
};

export function playAlertChime(severity: NotificationSeverity): void {
  if (typeof window === 'undefined') return;
  const win = window as WindowWithWebkitAudio;
  const AudioCtor = window.AudioContext ?? win.webkitAudioContext;
  if (!AudioCtor) return;

  try {
    const ctx = new AudioCtor();
    const notes = CHIME_SEQUENCES[severity];
    const baseTime = ctx.currentTime;

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = baseTime + idx * 0.11;
      const duration = 0.14;

      osc.type = severity === 'error' ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.12, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, start + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(start);
      osc.stop(start + duration + 0.02);
    });

    const totalMs = Math.ceil((notes.length * 0.11 + 0.25) * 1000);
    window.setTimeout(() => {
      void ctx.close().catch(() => undefined);
    }, totalMs);
  } catch {
    // Ignore autoplay policy restrictions before user gesture
  }
}
