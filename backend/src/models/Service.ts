import mongoose, { Schema, type Document, type Types } from 'mongoose';
import { toSlug } from '../utils/slugify';

export interface IService extends Document {
  divisionId?: Types.ObjectId | null;
  title: string;
  slug: string;
  summary: string;
  description: string;
  deliverables: string[];
  imageUrl?: string;
  imagePublicId?: string;
  order: number;
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ServiceSchema = new Schema<IService>(
  {
    divisionId: { type: Schema.Types.ObjectId, ref: 'BusinessDivision', default: null, index: true },
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    summary: { type: String, required: true },
    description: { type: String, default: '' },
    deliverables: [{ type: String }],
    imageUrl: { type: String, default: '' },
    imagePublicId: { type: String, default: '' },
    order: { type: Number, default: 0, index: true },
    isPublished: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

ServiceSchema.pre('validate', function () {
  if (this.title && !this.slug) {
    this.slug = toSlug(this.title);
  }
});

export const Service =
  mongoose.models.Service || mongoose.model<IService>('Service', ServiceSchema);
