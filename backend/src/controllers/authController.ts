import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import type { Request, Response } from 'express';
import { connectDatabase, getDatabaseStatus } from '../config/db';
import { env } from '../config/env';
import {
  clearAdminAuthCookie,
  setAdminAuthCookie,
  signAdminToken,
  type AuthenticatedRequest,
} from '../middleware/auth';
import { Admin } from '../models/Admin';
import { logAdminActivity } from '../services/activityService';
import { sendPasswordResetEmail } from '../services/emailService';
import { seedInitialDatabaseIfEmpty } from '../services/seedService';

export async function getSetupStatus(_req: Request, res: Response): Promise<void> {
  let dbStatus = getDatabaseStatus();
  if (dbStatus.configured && !dbStatus.connected) {
    const reconnected = await connectDatabase();
    if (reconnected) {
      await seedInitialDatabaseIfEmpty();
    }
    dbStatus = getDatabaseStatus();
  }

  if (!dbStatus.connected) {
    res.json({
      success: true,
      data: {
        dbConfigured: dbStatus.configured,
        dbConnected: false,
        needsSetup: false,
        dbError: dbStatus.error,
      },
    });
    return;
  }

  const adminCount = await Admin.countDocuments();
  res.json({
    success: true,
    data: {
      dbConfigured: true,
      dbConnected: true,
      needsSetup: adminCount === 0,
    },
  });
}

export async function setupInitialAdmin(req: Request, res: Response): Promise<void> {
  const adminCount = await Admin.countDocuments();
  if (adminCount > 0) {
    res.status(403).json({
      success: false,
      message: 'Initial administrator is already configured. Please sign in.',
    });
    return;
  }

  const { name, email, password } = req.body as {
    name: string;
    email: string;
    password: string;
  };

  const passwordHash = await bcrypt.hash(password, 12);
  const admin = await Admin.create({
    name,
    email: email.toLowerCase(),
    passwordHash,
    role: 'super_admin',
    status: 'active',
    designation: 'Chief Systems Administrator',
    lastLoginAt: new Date(),
  });

  await seedInitialDatabaseIfEmpty();

  const token = signAdminToken(admin);
  setAdminAuthCookie(res, token, req);

  await logAdminActivity({
    admin,
    action: 'SETUP_ADMIN',
    module: 'Auth',
    targetId: String(admin._id),
    summary: `Initial super admin account claimed for ${admin.email}`,
    req,
  });

  res.status(201).json({
    success: true,
    message: 'Super Admin account created successfully.',
    data: {
      token,
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
        designation: admin.designation,
        avatarUrl: admin.avatarUrl,
      },
    },
  });
}

export async function loginAdmin(req: Request, res: Response): Promise<void> {
  const { email, password } = req.body as { email: string; password: string };
  const normalizedEmail = email.toLowerCase();

  const admin = await Admin.findOne({ email: normalizedEmail }).select('+passwordHash');
  if (!admin) {
    res.status(401).json({ success: false, message: 'Invalid email or password.' });
    return;
  }

  if (admin.status !== 'active') {
    res.status(403).json({ success: false, message: 'Account is suspended. Contact Super Admin.' });
    return;
  }

  if (admin.lockUntil && admin.lockUntil > new Date()) {
    res.status(423).json({
      success: false,
      message: 'Account temporarily locked due to failed login attempts. Try again later.',
    });
    return;
  }

  const isMatch = await bcrypt.compare(password, admin.passwordHash);
  if (!isMatch) {
    admin.failedLoginAttempts += 1;
    if (admin.failedLoginAttempts >= 5) {
      admin.lockUntil = new Date(Date.now() + 15 * 60 * 1000);
    }
    await admin.save();
    res.status(401).json({ success: false, message: 'Invalid email or password.' });
    return;
  }

  admin.failedLoginAttempts = 0;
  admin.lockUntil = null;
  admin.lastLoginAt = new Date();
  await admin.save();

  const token = signAdminToken(admin);
  setAdminAuthCookie(res, token, req);

  await logAdminActivity({
    admin,
    action: 'LOGIN',
    module: 'Auth',
    targetId: String(admin._id),
    summary: `Signed in to Admin Dashboard`,
    req,
  });

  res.json({
    success: true,
    message: 'Authenticated successfully.',
    data: {
      token,
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
        designation: admin.designation,
        avatarUrl: admin.avatarUrl,
      },
    },
  });
}

export async function logoutAdmin(req: Request, res: Response): Promise<void> {
  clearAdminAuthCookie(res, req);
  res.json({ success: true, message: 'Logged out successfully.' });
}

export async function getCurrentAdmin(req: AuthenticatedRequest, res: Response): Promise<void> {
  if (!req.admin) {
    res.status(401).json({ success: false, message: 'Not authenticated.' });
    return;
  }
  res.json({
    success: true,
    data: {
      id: req.admin._id,
      name: req.admin.name,
      email: req.admin.email,
      role: req.admin.role,
      status: req.admin.status,
      designation: req.admin.designation,
      avatarUrl: req.admin.avatarUrl,
      lastLoginAt: req.admin.lastLoginAt,
    },
  });
}

export async function updateProfile(req: AuthenticatedRequest, res: Response): Promise<void> {
  if (!req.admin) {
    res.status(401).json({ success: false, message: 'Not authenticated.' });
    return;
  }
  const { name, designation, avatarUrl } = req.body as {
    name?: string;
    designation?: string;
    avatarUrl?: string;
  };
  if (name && name.trim().length >= 2) req.admin.name = name.trim();
  if (designation !== undefined) req.admin.designation = designation.trim();
  if (avatarUrl !== undefined) req.admin.avatarUrl = avatarUrl.trim();
  await req.admin.save();

  await logAdminActivity({
    admin: req.admin,
    action: 'UPDATE_PROFILE',
    module: 'AdminProfile',
    targetId: String(req.admin._id),
    summary: 'Updated admin profile information',
    req,
  });

  res.json({
    success: true,
    data: {
      id: req.admin._id,
      name: req.admin.name,
      email: req.admin.email,
      role: req.admin.role,
      status: req.admin.status,
      designation: req.admin.designation,
      avatarUrl: req.admin.avatarUrl,
      lastLoginAt: req.admin.lastLoginAt,
    },
  });
}

export async function changePassword(req: AuthenticatedRequest, res: Response): Promise<void> {
  if (!req.admin) {
    res.status(401).json({ success: false, message: 'Not authenticated.' });
    return;
  }
  const { currentPassword, newPassword } = req.body as {
    currentPassword: string;
    newPassword: string;
  };

  const admin = await Admin.findById(req.admin._id).select('+passwordHash');
  if (!admin) {
    res.status(404).json({ success: false, message: 'Admin not found.' });
    return;
  }

  const valid = await bcrypt.compare(currentPassword, admin.passwordHash);
  if (!valid) {
    res.status(400).json({ success: false, message: 'Current password is incorrect.' });
    return;
  }

  admin.passwordHash = await bcrypt.hash(newPassword, 12);
  await admin.save();

  await logAdminActivity({
    admin,
    action: 'CHANGE_PASSWORD',
    module: 'AdminProfile',
    targetId: String(admin._id),
    summary: 'Changed account password',
    req,
  });

  res.json({ success: true, message: 'Password updated successfully.' });
}

export async function forgotPassword(req: Request, res: Response): Promise<void> {
  const { email } = req.body as { email: string };
  const admin = await Admin.findOne({ email: email.toLowerCase() });

  if (admin) {
    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
    admin.resetPasswordTokenHash = tokenHash;
    admin.resetPasswordExpiresAt = new Date(Date.now() + 30 * 60 * 1000);
    await admin.save();

    const resetUrl = `${env.frontendUrl}/admin/login?resetToken=${rawToken}`;
    await sendPasswordResetEmail(admin.email, resetUrl);
  }

  // Always return generic success message to prevent email enumeration
  res.json({
    success: true,
    message:
      'If an account exists for that email, password reset instructions have been dispatched.',
  });
}

export async function resetPassword(req: Request, res: Response): Promise<void> {
  const { token, newPassword } = req.body as { token: string; newPassword: string };
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

  const admin = await Admin.findOne({
    resetPasswordTokenHash: tokenHash,
    resetPasswordExpiresAt: { $gt: new Date() },
  }).select('+passwordHash');

  if (!admin) {
    res.status(400).json({ success: false, message: 'Reset token is invalid or expired.' });
    return;
  }

  admin.passwordHash = await bcrypt.hash(newPassword, 12);
  admin.resetPasswordTokenHash = null;
  admin.resetPasswordExpiresAt = null;
  admin.failedLoginAttempts = 0;
  admin.lockUntil = null;
  await admin.save();

  await logAdminActivity({
    admin,
    action: 'RESET_PASSWORD',
    module: 'Auth',
    targetId: String(admin._id),
    summary: 'Completed password reset flow',
    req,
  });

  res.json({ success: true, message: 'Password has been reset. You may now sign in.' });
}
