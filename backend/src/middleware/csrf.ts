import type { NextFunction, Request, Response } from 'express';

const MUTATING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

export function verifyCsrfOrigin(req: Request, res: Response, next: NextFunction): void {
  if (!MUTATING_METHODS.has(req.method)) {
    next();
    return;
  }

  // Only enforce Origin check when cookie-based auth is present without Bearer header
  const hasCookie = Boolean(req.cookies?.apex_admin_token);
  const hasBearer = Boolean(req.headers.authorization?.startsWith('Bearer '));
  if (!hasCookie || hasBearer) {
    next();
    return;
  }

  const origin = req.headers.origin;
  const host = (req.headers['x-forwarded-host'] as string) || req.headers.host || '';
  const requestedWith = req.headers['x-requested-with'];

  if (origin) {
    try {
      const originHost = new URL(origin).host;
      if (originHost === host) {
        next();
        return;
      }
    } catch {
      // fall through
    }
  } else if (requestedWith === 'XMLHttpRequest' || req.headers['content-type']?.includes('application/json')) {
    next();
    return;
  }

  res.status(403).json({
    success: false,
    message: 'Cross-origin request rejected by CSRF origin verification.',
  });
}
