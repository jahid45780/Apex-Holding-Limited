import mongoose, { Schema, type Document, type Types } from 'mongoose';
import { toSlug } from '../utils/slugify';

export interface IProduct extends Document {
  name: string;
  slug: string;
  divisionId: Types.ObjectId;
  subsidiaryId?: Types.ObjectId | null;
  categoryId?: Types.ObjectId | null;
  thumbnail: string;
  thumbnailPublicId?: string;
  images: { url: string; publicId?: string; alt?: string }[];
  shortDescription: string;
  description: string;
  technicalSpecs: { key: string; value: string }[];
  tags: string[];
  brochureUrl?: string;
  brochurePublicId?: string;
  status: 'draft' | 'published' | 'archived';
  isFeatured: boolean;
  order: number;
  seo: {
    title?: string;
    description?: string;
    keywords?: string[];
  };
  createdAt: Date;
  updatedAt: Date;
}

const ProductSchema = new Schema<IProduct>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    divisionId: {
      type: Schema.Types.ObjectId,
      ref: 'BusinessDivision',
      required: true,
      index: true,
    },
    subsidiaryId: {
      type: Schema.Types.ObjectId,
      ref: 'Subsidiary',
      default: null,
      index: true,
    },
    categoryId: {
      type: Schema.Types.ObjectId,
      ref: 'ProductCategory',
      default: null,
      index: true,
    },
    thumbnail: { type: String, default: '/images/division-textiles.jpg' },
    thumbnailPublicId: { type: String, default: '' },
    images: [
      {
        url: { type: String, required: true },
        publicId: { type: String, default: '' },
        alt: { type: String, default: '' },
      },
    ],
    shortDescription: { type: String, required: true },
    description: { type: String, required: true },
    technicalSpecs: [
      {
        key: { type: String, required: true },
        value: { type: String, required: true },
      },
    ],
    tags: [{ type: String, trim: true }],
    brochureUrl: { type: String, default: '' },
    brochurePublicId: { type: String, default: '' },
    status: {
      type: String,
      enum: ['draft', 'published', 'archived'],
      default: 'published',
      index: true,
    },
    isFeatured: { type: Boolean, default: false, index: true },
    order: { type: Number, default: 0, index: true },
    seo: {
      title: { type: String, default: '' },
      description: { type: String, default: '' },
      keywords: [{ type: String }],
    },
  },
  { timestamps: true }
);

ProductSchema.pre('validate', function () {
  if (this.name && !this.slug) {
    this.slug = toSlug(this.name);
  }
});

ProductSchema.index({ name: 'text', shortDescription: 'text', description: 'text', tags: 'text' });
ProductSchema.index({ status: 1, divisionId: 1, categoryId: 1, order: 1 });

export const Product =
  mongoose.models.Product || mongoose.model<IProduct>('Product', ProductSchema);
