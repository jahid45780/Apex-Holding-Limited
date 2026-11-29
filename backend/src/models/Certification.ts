import mongoose, { Schema, type Document } from 'mongoose';

export interface ICertification extends Document {
  name: string;
  scope: string;
  issuer: string;
  code?: string;
  url?: string;
  badgeUrl?: string;
  badgePublicId?: string;
  order: number;
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const CertificationSchema = new Schema<ICertification>(
  {
    name: { type: String, required: true, trim: true },
    scope: { type: String, required: true, trim: true },
    issuer: { type: String, default: '' },
    code: { type: String, default: '' },
    url: { type: String, default: '' },
    badgeUrl: { type: String, default: '' },
    badgePublicId: { type: String, default: '' },
    order: { type: Number, default: 0, index: true },
    isPublished: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export const Certification =
  mongoose.models.Certification ||
  mongoose.model<ICertification>('Certification', CertificationSchema);
