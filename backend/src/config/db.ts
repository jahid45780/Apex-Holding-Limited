import mongoose from 'mongoose';
import { env } from './env';

mongoose.set('bufferCommands', false);

let connectionPromise: Promise<boolean> | null = null;
let lastError: string | null = null;

export async function connectDatabase(): Promise<boolean> {
  if (!env.mongodbUri) {
    lastError = 'MONGODB_URI is not configured.';
    return false;
  }

  if (mongoose.connection.readyState === 1) {
    lastError = null;
    return true;
  }

  if (!connectionPromise) {
    connectionPromise = mongoose
      .connect(env.mongodbUri, {
        serverSelectionTimeoutMS: 5000,
        maxPoolSize: 10,
      })
      .then(() => {
        lastError = null;
        return true;
      })
      .catch((err: unknown) => {
        lastError = err instanceof Error ? err.message : 'Failed to connect to MongoDB.';
        connectionPromise = null;
        return false;
      });
  }

  return connectionPromise;
}

export function isDatabaseConnected(): boolean {
  return mongoose.connection.readyState === 1;
}

export function getDatabaseStatus() {
  return {
    configured: Boolean(env.mongodbUri),
    connected: mongoose.connection.readyState === 1,
    readyState: mongoose.connection.readyState,
    error: lastError,
  };
}
