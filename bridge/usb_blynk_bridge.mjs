import { SerialPort } from 'serialport';
import { ReadlineParser } from '@serialport/parser-readline';

const token = (process.env.BLYNK_AUTH_TOKEN || process.argv[2] || '').trim();
const server = (process.env.BLYNK_SERVER || process.argv[3] || 'blynk.cloud').trim();
const forcedPort = (process.env.COM_PORT || process.argv[4] || '').trim();

if (!token) {
  console.error('Missing BLYNK_AUTH_TOKEN.');
  console.error('Usage: node usb_blynk_bridge.mjs <BLYNK_AUTH_TOKEN> [blynk.cloud] [COM3]');
  process.exit(1);
}

const baseUrl = `https://${server}/external/api`;

async function detectArduinoPort() {
  if (forcedPort) return forcedPort;
  const ports = await SerialPort.list();
  if (ports.length === 0) {
    throw new Error('No USB serial ports detected. Plug in the Arduino Uno first.');
  }
  const match = ports.find((p) => {
    const label = `${p.manufacturer || ''} ${p.friendlyName || ''}`.toLowerCase();
    return label.includes('arduino') || label.includes('ch340') || label.includes('usb');
  });
  return (match || ports[0]).path;
}

async function pushBlynkTelemetry(data) {
  const params = new URLSearchParams({
    token,
    v0: String(data.wetFill ?? 0),
    v1: String(data.dryFill ?? 0),
    v2: String(data.moisture ?? 0),
    v3: String(data.lastType ?? 'Idle'),
    v7: String(data.wetCount ?? 0),
    v8: String(data.dryCount ?? 0),
  });
  const res = await fetch(`${baseUrl}/batch/update?${params.toString()}`);
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Blynk batch update failed (${res.status}): ${body}`);
  }
}

async function main() {
  const portPath = await detectArduinoPort();
  console.log(`[BRIDGE] Connecting to Arduino Uno on ${portPath} @ 115200 baud...`);
  console.log(`[BRIDGE] Syncing with Blynk server: ${server}`);

  const port = new SerialPort({ path: portPath, baudRate: 115200 });
  const parser = port.pipe(new ReadlineParser({ delimiter: '\n' }));

  let lastMode = null;
  let lastServo = null;
  let lastPower = null;
  let lastPushMs = 0;

  const sendSerial = (line) => {
    port.write(`${line}\n`);
  };

  parser.on('data', async (rawLine) => {
    const line = String(rawLine).trim();
    if (!line.startsWith('{')) return;
    try {
      const data = JSON.parse(line);
      const now = Date.now();
      if (now - lastPushMs >= 1000) {
        lastPushMs = now;
        await pushBlynkTelemetry(data);
        console.log(
          `[USB -> BLYNK] Wet=${data.wetFill}% Dry=${data.dryFill}% Moisture=${data.moisture}% Counts=(W:${data.wetCount},D:${data.dryCount})`,
        );
      }
    } catch (err) {
      console.error(`[BRIDGE] Telemetry error: ${err.message}`);
    }
  });

  // Poll Blynk Virtual Pins V4, V5, V6, V9 every 1500ms and forward changes to Arduino
  setInterval(async () => {
    try {
      const res = await fetch(`${baseUrl}/get?token=${encodeURIComponent(token)}&v4&v5&v6&v9`);
      if (!res.ok) return;
      const pins = await res.json();

      const mode = Number(pins.v4);
      const servo = Number(pins.v5);
      const power = Number(pins.v6);
      const reset = Number(pins.v9);

      if (Number.isFinite(power) && power !== lastPower) {
        if (lastPower !== null) sendSerial(`POWER:${power === 0 ? 0 : 1}`);
        lastPower = power;
      }
      if (Number.isFinite(mode) && mode !== lastMode) {
        if (lastMode !== null) sendSerial(`MODE:${mode === 1 ? 1 : 0}`);
        lastMode = mode;
      }
      if (Number.isFinite(servo) && servo !== lastServo) {
        if (lastServo !== null) sendSerial(`SERVO:${servo}`);
        lastServo = servo;
      }
      if (reset === 1) {
        sendSerial('RESET:1');
        await fetch(`${baseUrl}/update?token=${encodeURIComponent(token)}&v9=0`);
        console.log('[BLYNK -> USB] Reset counters triggered');
      }
    } catch (err) {
      console.error(`[BRIDGE] Poll error: ${err.message}`);
    }
  }, 1500);

  port.on('error', (err) => {
    console.error(`[USB ERROR] ${err.message}`);
  });
}

main().catch((err) => {
  console.error(`[BRIDGE FATAL] ${err.message}`);
  process.exit(1);
});
