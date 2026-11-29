import mongoose, { Schema, type Document } from 'mongoose';
import { toSlug } from '../utils/slugify';

export interface IBusinessDivision extends Document {
  name: string;
  slug: string;
  indexLabel: string;
  shortTitle: string;
  tagline: string;
  summary: string;
  description: string;
  markets: string;
  coverImage: string;
  coverPublicId?: string;
  gallery: { url: string; publicId?: string; caption?: string }[];
  isFeatured: boolean;
  order: number;
  isPublished: boolean;
  seo: {
    title?: string;
    description?: string;
    keywords?: string[];
  };
  createdAt: Date;
  updatedAt: Date;
}

const BusinessDivisionSchema = new Schema<IBusinessDivision>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    indexLabel: { type: String, default: '01.' },
    shortTitle: { type: String, required: true, trim: true },
    tagline: { type: String, default: '', trim: true },
    summary: { type: String, required: true },
    description: { type: String, default: '' },
    markets: { type: String, default: '' },
    coverImage: { type: String, default: '/images/division-textiles.jpg' },
    coverPublicId: { type: String, default: '' },
    gallery: [
      {
        url: { type: String, required: true },
        publicId: { type: String, default: '' },
        caption: { type: String, default: '' },
      },
    ],
    isFeatured: { type: Boolean, default: false, index: true },
    order: { type: Number, default: 0, index: true },
    isPublished: { type: Boolean, default: true, index: true },
    seo: {
      title: { type: String, default: '' },
      description: { type: String, default: '' },
      keywords: [{ type: String }],
    },
  },
  { timestamps: true }
);

BusinessDivisionSchema.pre('validate', function () {
  if (this.name && !this.slug) {
    this.slug = toSlug(this.name);
  }
});

BusinessDivisionSchema.index({ isPublished: 1, order: 1 });

export const BusinessDivision =
  mongoose.models.BusinessDivision ||
  mongoose.model<IBusinessDivision>('BusinessDivision', BusinessDivisionSchema);
