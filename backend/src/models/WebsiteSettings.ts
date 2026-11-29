import mongoose, { Schema, type Document } from 'mongoose';

export interface INavLink {
  id: string;
  label: string;
  href: string;
  order: number;
  isEnabled: boolean;
  openInNewTab?: boolean;
}

export interface IWebsiteSettings extends Document {
  siteName: string;
  tagline: string;
  logoUrl: string;
  logoPublicId?: string;
  faviconUrl: string;
  contactTitle: string;
  contactDescription: string;
  officeAddress: string;
  phones: string[];
  emails: string[];
  mapEmbedUrl: string;
  workingHours: string;
  socialLinks: {
    linkedin: string;
    facebook: string;
    instagram: string;
    youtube?: string;
    twitter?: string;
  };
  navbarLinks: INavLink[];
  footerDescription: string;
  footerCopyright: string;
  footerLinks: { label: string; href: string }[];
  createdAt: Date;
  updatedAt: Date;
}

const WebsiteSettingsSchema = new Schema<IWebsiteSettings>(
  {
    siteName: { type: String, default: 'Apex Holdings Limited' },
    tagline: {
      type: String,
      default: 'Diversified Management & Export Manufacturing Group · Dhaka, Bangladesh',
    },
    logoUrl: { type: String, default: '/images/apex-logo.png' },
    logoPublicId: { type: String, default: '' },
    faviconUrl: { type: String, default: '/images/apex-logo.png' },
    contactTitle: {
      type: String,
      default: 'Connect With Our Group Management & Export Teams',
    },
    contactDescription: {
      type: String,
      default:
        'Reach out directly for export manufacturing partnerships, buyer compliance audits, industrial chemical supply, or career opportunities across our 15+ concerns.',
    },
    officeAddress: {
      type: String,
      default: '18 Gulshan Avenue, Shanta Skymark, Gulshan, Dhaka-1212, Bangladesh',
    },
    phones: [{ type: String }],
    emails: [{ type: String }],
    mapEmbedUrl: { type: String, default: '' },
    workingHours: { type: String, default: 'Sat – Thu, 08:00 AM – 04:30 PM' },
    socialLinks: {
      linkedin: { type: String, default: '' },
      facebook: { type: String, default: '' },
      instagram: { type: String, default: '' },
      youtube: { type: String, default: '' },
      twitter: { type: String, default: '' },
    },
    navbarLinks: [
      {
        id: { type: String, required: true },
        label: { type: String, required: true },
        href: { type: String, required: true },
        order: { type: Number, default: 0 },
        isEnabled: { type: Boolean, default: true },
        openInNewTab: { type: Boolean, default: false },
      },
    ],
    footerDescription: { type: String, default: '' },
    footerCopyright: {
      type: String,
      default: 'Apex Holdings Limited. All Rights Reserved.',
    },
    footerLinks: [
      {
        label: { type: String, required: true },
        href: { type: String, required: true },
      },
    ],
  },
  { timestamps: true }
);

export const WebsiteSettings =
  mongoose.models.WebsiteSettings ||
  mongoose.model<IWebsiteSettings>('WebsiteSettings', WebsiteSettingsSchema);
