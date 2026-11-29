import mongoose, { Schema, type Document } from 'mongoose';
import { toSlug } from '../utils/slugify';

export interface ICareer extends Document {
  title: string;
  slug: string;
  department: string;
  employmentType: 'Full-Time' | 'Part-Time' | 'Contract' | 'Internship';
  location: string;
  description: string;
  requirements: string[];
  deadline?: Date | null;
  status: 'open' | 'closed' | 'draft';
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const CareerSchema = new Schema<ICareer>(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    department: { type: String, required: true, trim: true, index: true },
    employmentType: {
      type: String,
      enum: ['Full-Time', 'Part-Time', 'Contract', 'Internship'],
      default: 'Full-Time',
    },
    location: { type: String, default: 'Dhaka, Bangladesh' },
    description: { type: String, required: true },
    requirements: [{ type: String }],
    deadline: { type: Date, default: null },
    status: {
      type: String,
      enum: ['open', 'closed', 'draft'],
      default: 'open',
      index: true,
    },
    isPublished: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

CareerSchema.pre('validate', function () {
  if (this.title && !this.slug) {
    this.slug = toSlug(this.title);
  }
});

export const Career =
  mongoose.models.Career || mongoose.model<ICareer>('Career', CareerSchema);
