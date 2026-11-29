import mongoose, { Schema, type Document } from 'mongoose';

export interface IHeroSlide extends Document {
  title: string;
  subtitle: string;
  description: string;
  backgroundImage: string;
  backgroundPublicId?: string;
  mobileImage?: string;
  mobilePublicId?: string;
  ctaLabel: string;
  ctaHref: string;
  order: number;
  isEnabled: boolean;
  isActive: boolean;
  autoplayEnabled: boolean;
  autoplayIntervalMs: number;
  transitionDurationMs: number;
  createdAt: Date;
  updatedAt: Date;
}

const HeroSlideSchema = new Schema<IHeroSlide>(
  {
    title: { type: String, required: true, trim: true },
    subtitle: { type: String, default: '', trim: true },
    description: { type: String, default: '', trim: true },
    backgroundImage: { type: String, required: true, trim: true },
    backgroundPublicId: { type: String, default: '' },
    mobileImage: { type: String, default: '' },
    mobilePublicId: { type: String, default: '' },
    ctaLabel: { type: String, default: 'Explore Our Businesses', trim: true },
    ctaHref: { type: String, default: '#divisions', trim: true },
    order: { type: Number, default: 0, index: true },
    isEnabled: { type: Boolean, default: true, index: true },
    isActive: { type: Boolean, default: false },
    autoplayEnabled: { type: Boolean, default: true },
    autoplayIntervalMs: { type: Number, default: 6000 },
    transitionDurationMs: { type: Number, default: 500 },
  },
  { timestamps: true }
);

HeroSlideSchema.index({ isEnabled: 1, order: 1 });

export const HeroSlide =
  mongoose.models.HeroSlide || mongoose.model<IHeroSlide>('HeroSlide', HeroSlideSchema);
