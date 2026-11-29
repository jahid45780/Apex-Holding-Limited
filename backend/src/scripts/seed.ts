import { connectDatabase } from '../config/db';
import { seedInitialDatabaseIfEmpty } from '../services/seedService';

async function run() {
  const connected = await connectDatabase();
  if (!connected) {
    console.error('Failed to connect to MongoDB. Ensure MONGODB_URI is set in .env.');
    process.exit(1);
  }
  await seedInitialDatabaseIfEmpty();
  console.log('Apex Holdings MongoDB seed completed.');
  process.exit(0);
}

run().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
