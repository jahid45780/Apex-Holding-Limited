import mongoose, { Schema, type Document } from 'mongoose';

export interface ISustainability extends Document {
  overview: string;
  greenManufacturing: string;
  initiatives: {
    index: string;
    title: string;
    summary: string;
    highlights: string[];
    order: number;
    isPublished: boolean;
  }[];
  images: { url: string; publicId?: string; caption?: string }[];
  reports: { title: string; year: string; url: string; publicId?: string }[];
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const SustainabilitySchema = new Schema<ISustainability>(
  {
    overview: { type: String, required: true },
    greenManufacturing: { type: String, default: '' },
    initiatives: [
      {
        index: { type: String, default: '01.' },
        title: { type: String, required: true },
        summary: { type: String, required: true },
        highlights: [{ type: String }],
        order: { type: Number, default: 0 },
        isPublished: { type: Boolean, default: true },
      },
    ],
    images: [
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

export const Sustainability =
  mongoose.models.Sustainability ||
  mongoose.model<ISustainability>('Sustainability', SustainabilitySchema);
