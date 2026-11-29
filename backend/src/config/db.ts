import mongoose from 'mongoose';
import { env } from './env';

mongoose.set('bufferCommands', false);

let connectionPromise: Promise<boolean> | null = null;
let lastError: string | null = null;
let listenersRegistered = false;

function formatMongoConnectionError(err: unknown): string {
  const raw = err instanceof Error ? err.message : 'Failed to connect to MongoDB.';
  if (/authentication failed|bad auth|auth failed/i.test(raw)) {
    return 'MongoDB authentication failed. Verify your database username and password in MONGODB_URI.';
  }
  if (/ENOTFOUND|querySrv|getaddrinfo/i.test(raw)) {
    return 'Unable to resolve MongoDB host. Check your cluster hostname and internet/DNS connectivity.';
  }
  if (/ECONNREFUSED/i.test(raw)) {
    return 'MongoDB connection refused. Ensure your local MongoDB service is running or verify the port in MONGODB_URI.';
  }
  if (/timed out|ServerSelectionError|ETIMEDOUT/i.test(raw)) {
    return 'MongoDB connection timed out. Check Atlas Network Access (IP allowlist) and firewall rules.';
  }
  if (/Invalid scheme|URI malformed/i.test(raw)) {
    return 'Invalid MONGODB_URI format. Must begin with mongodb:// or mongodb+srv://.';
  }
  return raw;
}

function registerConnectionListeners(): void {
  if (listenersRegistered) return;
  listenersRegistered = true;

  mongoose.connection.on('connected', () => {
    lastError = null;
    console.log('[MongoDB] Connected successfully.');
  });

  mongoose.connection.on('reconnected', () => {
    lastError = null;
    console.log('[MongoDB] Reconnected to database.');
  });

  mongoose.connection.on('disconnected', () => {
    connectionPromise = null;
    console.warn('[MongoDB] Disconnected from database.');
  });

  mongoose.connection.on('error', (err) => {
    lastError = formatMongoConnectionError(err);
    connectionPromise = null;
    console.error(`[MongoDB] Connection error: ${lastError}`);
  });
}

export async function connectDatabase(): Promise<boolean> {
  const activeUri = env.mongodbUri || process.env.MONGODB_URI?.trim() || '';

  if (!activeUri) {
    lastError = 'MONGODB_URI is not configured.';
    return false;
  }

  if (
    !activeUri.startsWith('mongodb://') &&
    !activeUri.startsWith('mongodb+srv://')
  ) {
    lastError = 'Invalid MONGODB_URI scheme. Must begin with mongodb:// or mongodb+srv://.';
    console.error(`[MongoDB] ${lastError}`);
    return false;
  }

  if (mongoose.connection.readyState === 1) {
    lastError = null;
    return true;
  }

  registerConnectionListeners();

  if (!connectionPromise) {
    connectionPromise = mongoose
      .connect(activeUri, {
        serverSelectionTimeoutMS: 8000,
        socketTimeoutMS: 45000,
        maxPoolSize: 10,
      })
      .then(() => {
        lastError = null;
        return true;
      })
      .catch((err: unknown) => {
        lastError = formatMongoConnectionError(err);
        console.error(`[MongoDB] Failed to establish initial connection: ${lastError}`);
        connectionPromise = null;
        return false;
      });
  }

  return connectionPromise;
}

export async function disconnectDatabase(): Promise<void> {
  connectionPromise = null;
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

export function isDatabaseConnected(): boolean {
  return mongoose.connection.readyState === 1;
}

export function getDatabaseStatus() {
  const activeUri = env.mongodbUri || process.env.MONGODB_URI?.trim() || '';
  return {
    configured: Boolean(activeUri),
    connected: mongoose.connection.readyState === 1,
    readyState: mongoose.connection.readyState,
    error: lastError,
  };
}
