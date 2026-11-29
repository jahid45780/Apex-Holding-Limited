import crypto from 'crypto';
import dotenv from 'dotenv';

dotenv.config();

// Ephemeral fallback secret for preview/dev if JWT_SECRET is unset in environment
const ephemeralJwtSecret = crypto.randomBytes(32).toString('hex');

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProd: process.env.NODE_ENV === 'production',
  port: Number(process.env.PORT || 5000),
  frontendUrl: process.env.FRONTEND_URL || process.env.APP_URL || 'http://localhost:3000',
  mongodbUri: process.env.MONGODB_URI?.trim() || '',
  jwtSecret: process.env.JWT_SECRET?.trim() || ephemeralJwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  initialAdminEmail: process.env.INITIAL_ADMIN_EMAIL?.trim() || '',
  initialAdminPassword: process.env.INITIAL_ADMIN_PASSWORD?.trim() || '',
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
