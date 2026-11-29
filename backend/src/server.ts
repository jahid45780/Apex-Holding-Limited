import { connectDatabase } from './config/db';
import { env } from './config/env';
import { createApiRouterApp } from './app';
import { seedInitialDatabaseIfEmpty } from './services/seedService';

async function bootstrap() {
  const app = createApiRouterApp();

  if (env.mongodbUri) {
    const connected = await connectDatabase();
    if (connected) {
      await seedInitialDatabaseIfEmpty();
      console.log('Connected to MongoDB and verified initial seed.');
    } else {
      console.warn('MongoDB connection failed on startup; check MONGODB_URI.');
    }
  } else {
    console.warn('MONGODB_URI is not set. Database endpoints will return 503 until configured.');
  }

  app.listen(env.port, () => {
    console.log(`Apex Holdings Express API listening on port ${env.port}`);
  });
}

bootstrap().catch((err) => {
  console.error('Backend startup error:', err);
  process.exit(1);
});
