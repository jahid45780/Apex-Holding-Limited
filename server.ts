import express from 'express';
import next from 'next';
import { createApiRouterApp } from './backend/src/app';
import { connectDatabase } from './backend/src/config/db';
import { env } from './backend/src/config/env';
import { seedInitialDatabaseIfEmpty } from './backend/src/services/seedService';

const dev = process.env.NODE_ENV !== 'production';
const port = Number(process.env.PORT || 3000);
const nextApp = next({ dev });
const handle = nextApp.getRequestHandler();

async function startUnifiedServer() {
  await nextApp.prepare();

  if (env.mongodbUri) {
    const connected = await connectDatabase();
    if (connected) {
      await seedInitialDatabaseIfEmpty();
    }
  }

  const server = express();
  server.set('trust proxy', 1);

  // Mount /api/v1 Express CMS API cleanly before Next.js handler
  const apiApp = createApiRouterApp();
  server.use(apiApp);

  // Delegate all Next.js App Router pages & assets
  server.all(/.*/, (req, res) => handle(req, res));

  server.listen(port, '0.0.0.0', () => {
    console.log(`Apex Holdings Full-Stack App listening on http://localhost:${port}`);
  });
}

startUnifiedServer().catch((err) => {
  console.error('Unified server startup failed:', err);
  process.exit(1);
});
