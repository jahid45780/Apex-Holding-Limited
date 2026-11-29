import bcrypt from 'bcryptjs';
import readline from 'readline';
import { connectDatabase, disconnectDatabase } from '../config/db';
import { env, validateEnvironment } from '../config/env';
import { Admin } from '../models/Admin';

function prompt(question: string): Promise<string> {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer.trim());
    });
  });
}

async function run() {
  const envCheck = validateEnvironment({ requireDatabase: true });
  if (!envCheck.valid) {
    process.exit(1);
  }

  const connected = await connectDatabase();
  if (!connected) {
    console.error('[Create Admin] Failed to connect to MongoDB. Check MONGODB_URI.');
    process.exit(1);
  }

  try {
    const hasEnvCredentials = Boolean(env.adminEmail && env.adminPassword);
    const email = (env.adminEmail || (await prompt('Admin Email: '))).toLowerCase();
    const password = env.adminPassword || (await prompt('Admin Password (min 8 chars): '));
    const name = hasEnvCredentials
      ? env.adminName || 'Apex Super Admin'
      : (await prompt(`Admin Full Name (default: ${env.adminName}): `)) || env.adminName;

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 8) {
      console.error('[Create Admin] Valid email and password (min 8 characters) are required.');
      process.exitCode = 1;
      return;
    }

    const [existingByEmail, superAdminCount] = await Promise.all([
      Admin.findOne({ email }),
      Admin.countDocuments({ role: 'super_admin' }),
    ]);

    if (existingByEmail) {
      console.log(`[Create Admin] Admin already exists for ${email}. No duplicate created.`);
      return;
    }

    if (superAdminCount > 0) {
      console.log('[Create Admin] A Super Admin account already exists in MongoDB. No duplicate created.');
      return;
    }

    const passwordHash = await bcrypt.hash(password, 12);
    await Admin.create({
      name,
      email,
      passwordHash,
      role: 'super_admin',
      status: 'active',
      designation: 'Chief Systems Administrator',
    });

    console.log(`[Create Admin] Super Admin created successfully for ${email}.`);
  } finally {
    await disconnectDatabase();
  }
}

run().catch((err) => {
  console.error('[Create Admin] Fatal error:', err);
  process.exit(1);
});
