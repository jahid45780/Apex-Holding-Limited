import bcrypt from 'bcryptjs';
import readline from 'readline';
import { connectDatabase } from '../config/db';
import { env } from '../config/env';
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
  const connected = await connectDatabase();
  if (!connected) {
    console.error('Failed to connect to MongoDB. Check MONGODB_URI.');
    process.exit(1);
  }

  const email = (env.initialAdminEmail || (await prompt('Admin Email: '))).toLowerCase();
  const password = env.initialAdminPassword || (await prompt('Admin Password (min 8 chars): '));
  const name = (await prompt('Admin Full Name (default: Apex Super Admin): ')) || 'Apex Super Admin';

  if (!email || password.length < 8) {
    console.error('Valid email and password (min 8 characters) are required.');
    process.exit(1);
  }

  const existing = await Admin.findOne({ email });
  if (existing) {
    console.log(`Admin already exists for ${email}.`);
    process.exit(0);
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

  console.log(`Super Admin created successfully for ${email}.`);
  process.exit(0);
}

run().catch((err) => {
  console.error('Create admin error:', err);
  process.exit(1);
});
