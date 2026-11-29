import type { Request } from 'express';
import { ActivityLog } from '../models/ActivityLog';
import type { IAdmin } from '../models/Admin';

export async function logAdminActivity(params: {
  admin?: IAdmin;
  adminName?: string;
  adminEmail?: string;
  action: string;
  module: string;
  targetId?: string;
  summary: string;
  req?: Request;
}): Promise<void> {
  try {
    const ip =
      (params.req?.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
      params.req?.ip ||
      '';

    await ActivityLog.create({
      adminId: params.admin?._id || null,
      adminName: params.admin?.name || params.adminName || 'System',
      adminEmail: params.admin?.email || params.adminEmail || 'system',
      action: params.action,
      module: params.module,
      targetId: params.targetId || '',
      summary: params.summary,
      ipAddress: ip,
    });
  } catch {
    // Non-blocking audit log write
  }
}
