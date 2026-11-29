import { connectDatabase, disconnectDatabase } from './config/db';
import { env, validateEnvironment } from './config/env';
import { createApiRouterApp } from './app';
import { seedInitialDatabaseIfEmpty } from './services/seedService';

async function bootstrap() {
  const envCheck = validateEnvironment({ requireDatabase: true });
  if (!envCheck.valid) {
    console.error(
      '[Backend] Startup aborted: configure MONGODB_URI in your .env file before running the standalone API server.'
    );
    process.exit(1);
  }

  const connected = await connectDatabase();
  if (!connected) {
    console.error(
      '[Backend] Startup aborted: unable to establish an active MongoDB connection. Check MONGODB_URI, network access, and credentials.'
    );
    process.exit(1);
  }

  await seedInitialDatabaseIfEmpty();
  console.log('[Backend] MongoDB connected and initial corporate seed verified.');

  const app = createApiRouterApp();
  const server = app.listen(env.port, () => {
    console.log(`[Backend] Apex Holdings Express API listening on http://localhost:${env.port}`);
  });

  const shutdown = async (signal: string) => {
    console.log(`[Backend] Received ${signal}. Closing HTTP server and MongoDB connection...`);
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
}

bootstrap().catch(async (err) => {
  console.error('[Backend] Startup error:', err);
  await disconnectDatabase().catch(() => {});
  process.exit(1);
});
