import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { Admin, type AdminRole, type IAdmin } from '../models/Admin';

export interface AuthenticatedRequest extends Request {
  admin?: IAdmin;
}

export interface JwtPayloadData {
  sub: string;
  email: string;
  role: AdminRole;
}

export const ADMIN_COOKIE_NAME = 'apex_admin_token';

export function signAdminToken(admin: IAdmin): string {
  const payload: JwtPayloadData = {
    sub: String(admin._id),
    email: admin.email,
    role: admin.role,
  };
  return jwt.sign(payload, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn as jwt.SignOptions['expiresIn'],
  });
}

function isSecureRequest(req?: Request): boolean {
  if (env.isProd) return true;
  if (!req) return false;
  const proto = req.headers['x-forwarded-proto'];
  if (typeof proto === 'string' && proto.split(',')[0].trim() === 'https') {
    return true;
  }
  return Boolean(req.secure);
}

export function setAdminAuthCookie(res: Response, token: string, req?: Request): void {
  const useSecureCrossSite = isSecureRequest(req);
  res.cookie(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    secure: useSecureCrossSite,
    sameSite: useSecureCrossSite ? 'none' : 'lax',
    partitioned: useSecureCrossSite,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });
}

export function clearAdminAuthCookie(res: Response, req?: Request): void {
  const useSecureCrossSite = isSecureRequest(req);
  res.clearCookie(ADMIN_COOKIE_NAME, {
    httpOnly: true,
    secure: useSecureCrossSite,
    sameSite: useSecureCrossSite ? 'none' : 'lax',
    partitioned: useSecureCrossSite,
    path: '/',
  });
}

export async function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    const bearerToken =
      authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;
    const cookieToken = req.cookies?.[ADMIN_COOKIE_NAME] as string | undefined;
    const token = bearerToken || cookieToken;

    if (!token) {
      res.status(401).json({
        success: false,
        code: 'AUTH_REQUIRED',
        message: 'Authentication required.',
      });
      return;
    }

    const decoded = jwt.verify(token, env.jwtSecret) as JwtPayloadData;
    const admin = await Admin.findById(decoded.sub);
    if (!admin || admin.status !== 'active') {
      res.status(401).json({
        success: false,
        code: 'SESSION_INVALID',
        message: 'Admin session is invalid or suspended.',
      });
      return;
    }

    req.admin = admin;
    next();
  } catch (err) {
    const isExpired = err instanceof Error && err.name === 'TokenExpiredError';
    res.status(401).json({
      success: false,
      code: isExpired ? 'TOKEN_EXPIRED' : 'INVALID_TOKEN',
      message: isExpired
        ? 'Your session has expired. Please sign in again.'
        : 'Invalid or expired authentication token.',
    });
  }
}

export function requireRole(...allowedRoles: AdminRole[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.admin) {
      res.status(401).json({
        success: false,
        code: 'AUTH_REQUIRED',
        message: 'Authentication required.',
      });
      return;
    }
    if (!allowedRoles.includes(req.admin.role)) {
      res.status(403).json({
        success: false,
        code: 'FORBIDDEN',
        message: 'Insufficient permissions for this operation.',
      });
      return;
    }
    next();
  };
}
