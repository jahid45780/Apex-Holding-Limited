import mongoose, { Schema, type Document, type Types } from 'mongoose';
import { toSlug } from '../utils/slugify';

export interface ISubsidiary extends Document {
  divisionId: Types.ObjectId;
  name: string;
  slug: string;
  established?: string;
  focus: string;
  description: string;
  websiteUrl?: string;
  factoryInfo?: string;
  productionCapacity?: string;
  certifications: string[];
  capabilities: string[];
  coverImage?: string;
  coverPublicId?: string;
  gallery: { url: string; publicId?: string; caption?: string }[];
  isPublicListed: boolean;
  order: number;
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const SubsidiarySchema = new Schema<ISubsidiary>(
  {
    divisionId: {
      type: Schema.Types.ObjectId,
      ref: 'BusinessDivision',
      required: true,
      index: true,
    },
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    established: { type: String, default: '' },
    focus: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    websiteUrl: { type: String, default: '' },
    factoryInfo: { type: String, default: '' },
    productionCapacity: { type: String, default: '' },
    certifications: [{ type: String }],
    capabilities: [{ type: String }],
    coverImage: { type: String, default: '' },
    coverPublicId: { type: String, default: '' },
    gallery: [
      {
        url: { type: String, required: true },
        publicId: { type: String, default: '' },
        caption: { type: String, default: '' },
      },
    ],
    isPublicListed: { type: Boolean, default: false },
    order: { type: Number, default: 0, index: true },
    isPublished: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

SubsidiarySchema.pre('validate', function () {
  if (this.name && !this.slug) {
    this.slug = toSlug(this.name);
  }
});

SubsidiarySchema.index({ divisionId: 1, isPublished: 1, order: 1 });

export const Subsidiary =
  mongoose.models.Subsidiary || mongoose.model<ISubsidiary>('Subsidiary', SubsidiarySchema);
