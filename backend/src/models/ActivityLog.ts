import mongoose, { Schema, type Document, type Types } from 'mongoose';

export interface IActivityLog extends Document {
  adminId?: Types.ObjectId | null;
  adminName?: string;
  adminEmail: string;
  action: string;
  module: string;
  targetId?: string;
  summary: string;
  ipAddress?: string;
  createdAt: Date;
}

const ActivityLogSchema = new Schema<IActivityLog>(
  {
    adminId: { type: Schema.Types.ObjectId, ref: 'Admin', default: null, index: true },
    adminName: { type: String, default: '' },
    adminEmail: { type: String, required: true, index: true },
    action: { type: String, required: true, index: true },
    module: { type: String, required: true, index: true },
    targetId: { type: String, default: '' },
    summary: { type: String, required: true },
    ipAddress: { type: String, default: '' },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

ActivityLogSchema.index({ createdAt: -1 });

export const ActivityLog =
  mongoose.models.ActivityLog || mongoose.model<IActivityLog>('ActivityLog', ActivityLogSchema);
