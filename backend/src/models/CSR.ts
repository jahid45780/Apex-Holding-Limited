import mongoose, { Schema, type Document } from 'mongoose';

export interface ICSR extends Document {
  introduction: string;
  activities: {
    title: string;
    category: string;
    impactMetric?: string;
    description: string;
    order: number;
    isPublished: boolean;
  }[];
  socialInitiatives: {
    title: string;
    partner?: string;
    description: string;
    order: number;
    isPublished: boolean;
  }[];
  gallery: { url: string; publicId?: string; caption?: string }[];
  reports: { title: string; year: string; url: string; publicId?: string }[];
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const CSRSchema = new Schema<ICSR>(
  {
    introduction: { type: String, required: true },
    activities: [
      {
        title: { type: String, required: true },
        category: { type: String, default: 'Community & Workforce' },
        impactMetric: { type: String, default: '' },
        description: { type: String, required: true },
        order: { type: Number, default: 0 },
        isPublished: { type: Boolean, default: true },
      },
    ],
    socialInitiatives: [
      {
        title: { type: String, required: true },
        partner: { type: String, default: '' },
        description: { type: String, required: true },
        order: { type: Number, default: 0 },
        isPublished: { type: Boolean, default: true },
      },
    ],
    gallery: [
      {
        url: { type: String, required: true },
        publicId: { type: String, default: '' },
        caption: { type: String, default: '' },
      },
    ],
    reports: [
      {
        title: { type: String, required: true },
        year: { type: String, default: '' },
        url: { type: String, required: true },
        publicId: { type: String, default: '' },
      },
    ],
    isPublished: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export const CSR = mongoose.models.CSR || mongoose.model<ICSR>('CSR', CSRSchema);
