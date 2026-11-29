import mongoose, { Schema, type Document } from 'mongoose';

export interface IGallery extends Document {
  title: string;
  category: string;
  mediaType: 'image' | 'video' | 'document';
  url: string;
  publicId?: string;
  youtubeId?: string;
  duration?: string;
  description?: string;
  order: number;
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const GallerySchema = new Schema<IGallery>(
  {
    title: { type: String, required: true, trim: true },
    category: { type: String, default: 'Corporate Operations', trim: true, index: true },
    mediaType: {
      type: String,
      enum: ['image', 'video', 'document'],
      default: 'image',
      index: true,
    },
    url: { type: String, required: true },
    publicId: { type: String, default: '' },
    youtubeId: { type: String, default: '' },
    duration: { type: String, default: '' },
    description: { type: String, default: '' },
    order: { type: Number, default: 0, index: true },
    isPublished: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export const Gallery =
  mongoose.models.Gallery || mongoose.model<IGallery>('Gallery', GallerySchema);
