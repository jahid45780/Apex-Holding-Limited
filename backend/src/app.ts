import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env';
import { verifyCsrfOrigin } from './middleware/csrf';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import { apiRateLimiter } from './middleware/rateLimit';
import { sanitizeInputs } from './middleware/sanitize';
import v1Router from './routes/v1';

export function createApiRouterApp(): express.Express {
  const apiApp = express();
  apiApp.set('trust proxy', 1);

  apiApp.use(
    helmet({
      frameguard: false,
      contentSecurityPolicy: false,
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );

  apiApp.use(
    cors({
      origin: (origin, callback) => {
        if (!origin) {
          callback(null, true);
          return;
        }
        const allowedOrigins = [
          env.clientUrl,
          env.frontendUrl,
          'http://localhost:3000',
          'http://127.0.0.1:3000',
          'https://apexholdings.com',
        ].filter(Boolean);

        if (
          allowedOrigins.includes(origin) ||
          origin.endsWith('.run.app') ||
          origin.endsWith('.vercel.app')
        ) {
          callback(null, true);
          return;
        }
        const corsError = Object.assign(new Error('Not allowed by CORS policy.'), {
          status: 403,
        });
        callback(corsError);
      },
      credentials: true,
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    })
  );

  apiApp.use(cookieParser());
  apiApp.use(express.json({ limit: '2mb' }));
  apiApp.use(express.urlencoded({ extended: true, limit: '2mb' }));
  apiApp.use(sanitizeInputs);
  apiApp.use(verifyCsrfOrigin);
  apiApp.use(apiRateLimiter);

  apiApp.use('/api/v1', v1Router);
  apiApp.use(/^\/api\/v1\/.*/, notFoundHandler);
  apiApp.use(errorHandler);

  return apiApp;
}
