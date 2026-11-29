import { connectDatabase, disconnectDatabase } from '../config/db';
import { validateEnvironment } from '../config/env';
import { seedInitialDatabaseIfEmpty } from '../services/seedService';

async function run() {
  const envCheck = validateEnvironment({ requireDatabase: true });
  if (!envCheck.valid) {
    process.exit(1);
  }

  const connected = await connectDatabase();
  if (!connected) {
    console.error('[Seed] Failed to connect to MongoDB. Check MONGODB_URI and network access.');
    process.exit(1);
  }

  try {
    await seedInitialDatabaseIfEmpty();
    console.log('[Seed] Apex Holdings MongoDB seed completed.');
  } finally {
    await disconnectDatabase();
  }
}

run().catch((err) => {
  console.error('[Seed] Fatal seed error:', err);
  process.exit(1);
});
