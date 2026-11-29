import type { NextFunction, Request, Response } from 'express';
import { connectDatabase, isDatabaseConnected } from '../config/db';
import { env } from '../config/env';
import { handleOfflineFallback } from '../services/offlineFallback';

export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<void>
) {
  return (req: Request, res: Response, next: NextFunction): void => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

export async function ensureDbConnection(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const path = req.path.replace(/\/+$/, '') || '/';
  const isOfflineSubmission =
    req.method.toUpperCase() === 'POST' && (path === '/inquiries' || path === '/career/apply');

  if (!env.mongodbUri) {
    if (handleOfflineFallback(req, res)) return;
    if (isOfflineSubmission) {
      next();
      return;
    }
    res.status(503).json({
      success: false,
      code: 'DB_NOT_CONFIGURED',
      message: 'MongoDB URI is not configured. Set MONGODB_URI in environment variables.',
    });
    return;
  }

  if (!isDatabaseConnected()) {
    const ok = await connectDatabase();
    if (!ok) {
      if (handleOfflineFallback(req, res)) return;
      if (isOfflineSubmission) {
        next();
        return;
      }
      res.status(503).json({
        success: false,
        code: 'DB_UNAVAILABLE',
        message: 'Unable to reach MongoDB server. Please check MONGODB_URI.',
      });
      return;
    }
  }
  next();
}

export function notFoundHandler(req: Request, res: Response): void {
  res.status(404).json({
    success: false,
    message: `API endpoint not found: ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  const message = err instanceof Error ? err.message : 'Internal server error.';
  const status =
    typeof err === 'object' &&
    err !== null &&
    'status' in err &&
    typeof (err as { status?: number }).status === 'number'
      ? (err as { status: number }).status
      : 500;

  if (
    err instanceof Error &&
    (err.name === 'MongooseError' ||
      err.name === 'MongoNetworkError' ||
      message.includes('buffering timed out'))
  ) {
    res.status(503).json({
      success: false,
      code: 'DB_UNAVAILABLE',
      message: 'Service temporarily unavailable (database offline).',
    });
    return;
  }

  if (err instanceof Error && err.name === 'CastError') {
    res.status(400).json({
      success: false,
      code: 'INVALID_ID',
      message: 'Invalid identifier format.',
    });
    return;
  }

  if (err instanceof Error && err.name === 'ValidationError') {
    res.status(400).json({
      success: false,
      code: 'VALIDATION_ERROR',
      message,
    });
    return;
  }

  if (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    (err as { code?: number }).code === 11000
  ) {
    res.status(409).json({
      success: false,
      code: 'DUPLICATE_RECORD',
      message: 'A record with that unique value already exists.',
    });
    return;
  }

  if (err instanceof Error && (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError')) {
    res.status(401).json({
      success: false,
      code: err.name === 'TokenExpiredError' ? 'TOKEN_EXPIRED' : 'INVALID_TOKEN',
      message: 'Invalid or expired authentication token.',
    });
    return;
  }

  if (message.includes('Unsupported file type') || message.includes('File too large')) {
    res.status(400).json({ success: false, message });
    return;
  }

  res.status(status).json({
    success: false,
    message,
  });
}
