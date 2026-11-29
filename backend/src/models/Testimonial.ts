import mongoose, { Schema, type Document } from 'mongoose';

export interface ITestimonial extends Document {
  authorName: string;
  role: string;
  company: string;
  divisionName?: string;
  quote: string;
  avatarUrl?: string;
  avatarPublicId?: string;
  rating: number;
  order: number;
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const TestimonialSchema = new Schema<ITestimonial>(
  {
    authorName: { type: String, required: true, trim: true },
    role: { type: String, required: true, trim: true },
    company: { type: String, required: true, trim: true },
    divisionName: { type: String, default: '' },
    quote: { type: String, required: true },
    avatarUrl: { type: String, default: '' },
    avatarPublicId: { type: String, default: '' },
    rating: { type: Number, min: 1, max: 5, default: 5 },
    order: { type: Number, default: 0, index: true },
    isPublished: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export const Testimonial =
  mongoose.models.Testimonial || mongoose.model<ITestimonial>('Testimonial', TestimonialSchema);
