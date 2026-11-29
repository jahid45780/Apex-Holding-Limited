import mongoose, { Schema, type Document } from 'mongoose';

export interface IAbout extends Document {
  heroTitle: string;
  heroSubtitle: string;
  heroImage: string;
  introduction: string;
  history: string;
  overview: string;
  mission: string;
  vision: string;
  coreValues: {
    title: string;
    description: string;
    order: number;
    isPublished: boolean;
  }[];
  statistics: {
    value: string;
    label: string;
    context: string;
    order: number;
    isPublished: boolean;
  }[];
  timeline: {
    year: string;
    title: string;
    description: string;
    order: number;
    isPublished: boolean;
  }[];
  achievements: {
    title: string;
    year: string;
    description: string;
    order: number;
    isPublished: boolean;
  }[];
  corporateImages: {
    title: string;
    url: string;
    publicId?: string;
    caption?: string;
    order: number;
    isPublished: boolean;
  }[];
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const AboutSchema = new Schema<IAbout>(
  {
    heroTitle: { type: String, required: true, trim: true },
    heroSubtitle: { type: String, default: '', trim: true },
    heroImage: { type: String, default: '/images/hero-tower.jpg' },
    introduction: { type: String, required: true },
    history: { type: String, default: '' },
    overview: { type: String, default: '' },
    mission: { type: String, default: '' },
    vision: { type: String, default: '' },
    coreValues: [
      {
        title: { type: String, required: true },
        description: { type: String, default: '' },
        order: { type: Number, default: 0 },
        isPublished: { type: Boolean, default: true },
      },
    ],
    statistics: [
      {
        value: { type: String, required: true },
        label: { type: String, required: true },
        context: { type: String, default: '' },
        order: { type: Number, default: 0 },
        isPublished: { type: Boolean, default: true },
      },
    ],
    timeline: [
      {
        year: { type: String, required: true },
        title: { type: String, required: true },
        description: { type: String, default: '' },
        order: { type: Number, default: 0 },
        isPublished: { type: Boolean, default: true },
      },
    ],
    achievements: [
      {
        title: { type: String, required: true },
        year: { type: String, default: '' },
        description: { type: String, default: '' },
        order: { type: Number, default: 0 },
        isPublished: { type: Boolean, default: true },
      },
    ],
    corporateImages: [
      {
        title: { type: String, default: '' },
        url: { type: String, required: true },
        publicId: { type: String, default: '' },
        caption: { type: String, default: '' },
        order: { type: Number, default: 0 },
        isPublished: { type: Boolean, default: true },
      },
    ],
    isPublished: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export const About = mongoose.models.About || mongoose.model<IAbout>('About', AboutSchema);
