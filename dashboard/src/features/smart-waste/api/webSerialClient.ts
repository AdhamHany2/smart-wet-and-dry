interface SerialOptions {
  baudRate: number;
}

interface SerialPortLike {
  readable: ReadableStream<Uint8Array> | null;
  writable: WritableStream<Uint8Array> | null;
  open: (options: SerialOptions) => Promise<void>;
  close: () => Promise<void>;
}

interface SerialNavigatorLike {
  requestPort: () => Promise<SerialPortLike>;
}

type LineListener = (line: string) => void;
type DisconnectListener = (reason?: string) => void;

class WebSerialClient {
  private port: SerialPortLike | null = null;
  private reader: ReadableStreamDefaultReader<string> | null = null;
  private readableClosed: Promise<void> | null = null;
  private writer: WritableStreamDefaultWriter<Uint8Array> | null = null;
  private connected = false;
  private readonly encoder = new TextEncoder();

  public isSupported(): boolean {
    return typeof navigator !== 'undefined' && 'serial' in navigator;
  }

  public isConnected(): boolean {
    return this.connected;
  }

  public async connect(onLine: LineListener, onDisconnect: DisconnectListener): Promise<void> {
    if (!this.isSupported()) {
      throw new Error('Web Serial API is not supported in this browser. Use Chrome or Edge.');
    }

    await this.disconnect();

    const serialNav = (navigator as Navigator & { serial: SerialNavigatorLike }).serial;
    const port = await serialNav.requestPort();
    await port.open({ baudRate: 115200 });

    this.port = port;
    this.connected = true;

    if (port.writable) {
      this.writer = port.writable.getWriter();
    }

    if (port.readable) {
      const decoder = new TextDecoderStream();
      this.readableClosed = port.readable.pipeTo(
        decoder.writable as unknown as WritableStream<Uint8Array>,
      ).catch(() => undefined);
      this.reader = decoder.readable.getReader();
      void this.readLoop(onLine, onDisconnect);
    }

    await this.sendCommand('PING');
  }

  private async readLoop(onLine: LineListener, onDisconnect: DisconnectListener): Promise<void> {
    if (!this.reader) return;
    let buffer = '';

    try {
      while (this.connected) {
        const { value, done } = await this.reader.read();
        if (done) break;
        if (value) {
          buffer += value;
          const lines = buffer.split(/\r?\n/);
          buffer = lines.pop() ?? '';
          for (const raw of lines) {
            const trimmed = raw.trim();
            if (trimmed) onLine(trimmed);
          }
        }
      }
    } catch (err) {
      if (this.connected) {
        const msg = err instanceof Error ? err.message : 'USB serial read failed';
        onDisconnect(msg);
        return;
      }
    }

    if (this.connected) {
      this.connected = false;
      onDisconnect();
    }
  }

  public async sendCommand(command: string): Promise<void> {
    if (!this.connected || !this.writer) return;
    await this.writer.write(this.encoder.encode(`${command}\n`));
  }

  public async disconnect(): Promise<void> {
    this.connected = false;

    if (this.reader) {
      try {
        await this.reader.cancel();
      } catch {
        // Ignore cancel errors
      }
      try {
        this.reader.releaseLock();
      } catch {
        // Ignore release errors
      }
      this.reader = null;
    }

    if (this.readableClosed) {
      try {
        await this.readableClosed;
      } catch {
        // Ignore pipe cleanup errors
      }
      this.readableClosed = null;
    }

    if (this.writer) {
      try {
        this.writer.releaseLock();
      } catch {
        // Ignore release errors
      }
      this.writer = null;
    }

    if (this.port) {
      try {
        await this.port.close();
      } catch {
        // Ignore close errors
      }
      this.port = null;
    }
  }
}

export const webSerialClient = new WebSerialClient();
