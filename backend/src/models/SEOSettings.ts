import mongoose, { Schema, type Document } from 'mongoose';

export interface ISEOSettings extends Document {
  pageKey: string;
  slug: string;
  title: string;
  metaDescription: string;
  keywords: string[];
  canonicalUrl: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  twitterCard: 'summary' | 'summary_large_image';
  robotsIndex: boolean;
  robotsFollow: boolean;
  structuredDataJson: string;
  createdAt: Date;
  updatedAt: Date;
}

const SEOSettingsSchema = new Schema<ISEOSettings>(
  {
    pageKey: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    slug: { type: String, required: true, trim: true, index: true },
    title: { type: String, required: true, trim: true },
    metaDescription: { type: String, default: '' },
    keywords: [{ type: String, trim: true }],
    canonicalUrl: { type: String, default: '' },
    ogTitle: { type: String, default: '' },
    ogDescription: { type: String, default: '' },
    ogImage: { type: String, default: '' },
    twitterCard: {
      type: String,
      enum: ['summary', 'summary_large_image'],
      default: 'summary_large_image',
    },
    robotsIndex: { type: Boolean, default: true },
    robotsFollow: { type: Boolean, default: true },
    structuredDataJson: { type: String, default: '' },
  },
  { timestamps: true }
);

export const SEOSettings =
  mongoose.models.SEOSettings || mongoose.model<ISEOSettings>('SEOSettings', SEOSettingsSchema);
