import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

// Load .env from current working directory first, then parent workspace root if running inside /backend
const candidateEnvPaths = [
  path.resolve(process.cwd(), '.env'),
  path.resolve(process.cwd(), '.env.local'),
  path.resolve(process.cwd(), '../.env'),
  path.resolve(process.cwd(), '../.env.local'),
];

for (const envPath of candidateEnvPaths) {
  if (fs.existsSync(envPath)) {
    dotenv.config({ path: envPath });
  }
}

// Ephemeral fallback secret for preview/dev if JWT_SECRET is unset in environment
const ephemeralJwtSecret = crypto.randomBytes(32).toString('hex');
const hasConfiguredJwtSecret = Boolean(process.env.JWT_SECRET?.trim());

const resolvedClientUrl =
  process.env.CLIENT_URL?.trim() ||
  process.env.FRONTEND_URL?.trim() ||
  process.env.APP_URL?.trim() ||
  'http://localhost:3000';

const resolvedAdminEmail =
  process.env.ADMIN_EMAIL?.trim() || process.env.INITIAL_ADMIN_EMAIL?.trim() || '';
const resolvedAdminPassword =
  process.env.ADMIN_PASSWORD?.trim() || process.env.INITIAL_ADMIN_PASSWORD?.trim() || '';
const resolvedAdminName = process.env.ADMIN_NAME?.trim() || 'Apex Super Admin';

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProd: process.env.NODE_ENV === 'production',
  port: Number(process.env.PORT || 5000),
  clientUrl: resolvedClientUrl,
  frontendUrl: resolvedClientUrl,
  mongodbUri: process.env.MONGODB_URI?.trim() || '',
  jwtSecret: process.env.JWT_SECRET?.trim() || ephemeralJwtSecret,
  hasConfiguredJwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN?.trim() || '7d',
  adminName: resolvedAdminName,
  adminEmail: resolvedAdminEmail,
  adminPassword: resolvedAdminPassword,
  initialAdminEmail: resolvedAdminEmail,
  initialAdminPassword: resolvedAdminPassword,
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME?.trim() || '',
    apiKey: process.env.CLOUDINARY_API_KEY?.trim() || '',
    apiSecret: process.env.CLOUDINARY_API_SECRET?.trim() || '',
  },
  smtp: {
    host: process.env.SMTP_HOST?.trim() || '',
    port: Number(process.env.SMTP_PORT || 587),
    user: process.env.SMTP_USER?.trim() || '',
    pass: process.env.SMTP_PASS?.trim() || '',
    from: process.env.SMTP_FROM?.trim() || 'no-reply@apexholdings.com',
    notifyEmail: process.env.INQUIRY_NOTIFY_EMAIL?.trim() || 'info@apexholdings.com',
  },
};

export interface EnvValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

export function validateEnvironment(options?: { requireDatabase?: boolean }): EnvValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!env.mongodbUri) {
    const msg = 'MONGODB_URI is not set. Configure a MongoDB Atlas or local MongoDB connection string.';
    if (options?.requireDatabase) {
      errors.push(msg);
    } else {
      warnings.push(msg);
    }
  } else if (
    !env.mongodbUri.startsWith('mongodb://') &&
    !env.mongodbUri.startsWith('mongodb+srv://')
  ) {
    const msg = 'MONGODB_URI must start with "mongodb://" or "mongodb+srv://".';
    if (options?.requireDatabase) {
      errors.push(msg);
    } else {
      warnings.push(msg);
    }
  }

  if (!env.hasConfiguredJwtSecret) {
    warnings.push(
      'JWT_SECRET is not set. Using an ephemeral in-memory signing secret (sessions will reset on server restart).'
    );
  } else if (env.jwtSecret.length < 32) {
    warnings.push('JWT_SECRET is shorter than 32 characters. Use a 32+ character random secret for production.');
  }

  if (env.adminEmail && !env.adminPassword) {
    warnings.push('ADMIN_EMAIL is set without ADMIN_PASSWORD. Automatic Super Admin seeding will be skipped.');
  } else if (!env.adminEmail && env.adminPassword) {
    warnings.push('ADMIN_PASSWORD is set without ADMIN_EMAIL. Automatic Super Admin seeding will be skipped.');
  } else if (env.adminEmail && env.adminPassword && env.adminPassword.length < 8) {
    warnings.push('ADMIN_PASSWORD must be at least 8 characters to auto-seed the initial Super Admin.');
  }

  for (const w of warnings) {
    console.warn(`[ENV WARNING] ${w}`);
  }
  for (const e of errors) {
    console.error(`[ENV ERROR] ${e}`);
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}
