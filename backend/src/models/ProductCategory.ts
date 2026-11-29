import mongoose, { Schema, type Document } from 'mongoose';
import { toSlug } from '../utils/slugify';

export interface IProductCategory extends Document {
  name: string;
  slug: string;
  description: string;
  order: number;
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ProductCategorySchema = new Schema<IProductCategory>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    description: { type: String, default: '' },
    order: { type: Number, default: 0 },
    isPublished: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

ProductCategorySchema.pre('validate', function () {
  if (this.name && !this.slug) {
    this.slug = toSlug(this.name);
  }
});

export const ProductCategory =
  mongoose.models.ProductCategory ||
  mongoose.model<IProductCategory>('ProductCategory', ProductCategorySchema);
