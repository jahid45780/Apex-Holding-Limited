import fs from 'fs';
import path from 'path';
import express from 'express';
import next from 'next';
import { createApiRouterApp } from './backend/src/app';
import { connectDatabase, disconnectDatabase, getDatabaseStatus } from './backend/src/config/db';
import { env, validateEnvironment } from './backend/src/config/env';
import { seedInitialDatabaseIfEmpty } from './backend/src/services/seedService';

const dev = process.env.NODE_ENV !== 'production';
const port = Number(process.env.PORT || 3000);
const nextApp = next({ dev });
const handle = nextApp.getRequestHandler();

interface StoppableMongo {
  stop: (options?: { doCleanup?: boolean; force?: boolean }) => Promise<boolean>;
  getUri: (otherDb?: string, otherIp?: string) => string;
}

async function startDevMongoFallback(): Promise<StoppableMongo | null> {
  try {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    const dbPath = path.resolve('/tmp/apex-mongodb-data');
    fs.mkdirSync(dbPath, { recursive: true });

    let instance: StoppableMongo;
    try {
      instance = await MongoMemoryServer.create({
        instance: {
          dbName: 'apex_holdings',
          storageEngine: 'wiredTiger',
          dbPath,
        },
      });
    } catch {
      const lockFile = path.join(dbPath, 'mongod.lock');
      if (fs.existsSync(lockFile)) {
        fs.rmSync(lockFile, { force: true });
      }
      try {
        instance = await MongoMemoryServer.create({
          instance: {
            dbName: 'apex_holdings',
            storageEngine: 'wiredTiger',
            dbPath,
          },
        });
      } catch {
        instance = await MongoMemoryServer.create({
          instance: {
            dbName: 'apex_holdings',
          },
        });
      }
    }

    const uri = instance.getUri('apex_holdings');
    process.env.MONGODB_URI = uri;
    env.mongodbUri = uri;
    console.log(`[Unified Server] Local development MongoDB ready (${uri}).`);
    return instance;
  } catch (err) {
    console.warn(
      '[Unified Server] Could not start embedded local MongoDB fallback:',
      err instanceof Error ? err.message : err
    );
    return null;
  }
}

async function startUnifiedServer() {
  validateEnvironment({ requireDatabase: false });

  let localMongo: StoppableMongo | null = null;
  const [, startedLocal] = await Promise.all([
    nextApp.prepare(),
    !env.mongodbUri && dev ? startDevMongoFallback() : Promise.resolve(null),
  ]);
  localMongo = startedLocal;

  if (env.mongodbUri) {
    const connected = await connectDatabase();
    if (connected) {
      await seedInitialDatabaseIfEmpty();
      console.log('[Unified Server] MongoDB connected and initial seed verified.');
    } else {
      const status = getDatabaseStatus();
      console.error(
        `[Unified Server] MongoDB connection failed (${status.error || 'unknown error'}). Admin CMS will remain locked until MongoDB is reachable.`
      );
    }
  } else {
    console.warn(
      '[Unified Server] MONGODB_URI is not configured. Public website runs in fallback mode; Admin CMS routes return 503 until MONGODB_URI is configured.'
    );
  }

  const server = express();
  server.set('trust proxy', 1);

  // Mount /api/v1 Express CMS API cleanly before Next.js handler
  const apiApp = createApiRouterApp();
  server.use(apiApp);

  // Delegate all Next.js App Router pages & assets
  server.all(/.*/, (req, res) => handle(req, res));

  const httpServer = server.listen(port, '0.0.0.0', () => {
    console.log(`Apex Holdings Full-Stack App listening on http://localhost:${port}`);
  });

  let shuttingDown = false;
  const shutdown = async (signal: string) => {
    if (shuttingDown) return;
    shuttingDown = true;
    console.log(`[Unified Server] Received ${signal}. Shutting down gracefully...`);
    httpServer.close(async () => {
      await disconnectDatabase().catch(() => {});
      if (localMongo) {
        await localMongo.stop({ doCleanup: false }).catch(() => {});
      }
      process.exit(0);
    });
    httpServer.closeAllConnections?.();
  };

  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
}

startUnifiedServer().catch(async (err) => {
  console.error('Unified server startup failed:', err);
  await disconnectDatabase().catch(() => {});
  process.exit(1);
});
