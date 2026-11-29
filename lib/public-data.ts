import {
  BUSINESS_DIVISIONS,
  CERTIFICATIONS,
  CONTACT_INFO,
  CORPORATE_VIDEOS,
  HERO_SLIDES,
  KEY_STRENGTHS,
  SUSTAINABILITY_PILLARS,
} from './apex-data';

export interface DynamicHeroSlide {
  _id?: string;
  title: string;
  subtitle: string;
  description?: string;
  backgroundImage: string;
  mobileImage?: string;
  ctaLabel: string;
  ctaHref: string;
  order: number;
  isEnabled: boolean;
  isActive: boolean;
  autoplayEnabled?: boolean;
  autoplayIntervalMs?: number;
  transitionDurationMs?: number;
}

export interface DynamicSubsidiary {
  _id?: string;
  divisionId?: string;
  name: string;
  slug?: string;
  established?: string;
  focus: string;
  description: string;
  websiteUrl?: string;
  factoryInfo?: string;
  productionCapacity?: string;
  certifications?: string[];
  capabilities: string[];
  isPublicListed?: boolean;
}

export interface DynamicDivision {
  _id?: string;
  name: string;
  slug: string;
  indexLabel: string;
  shortTitle: string;
  tagline: string;
  summary: string;
  description?: string;
  markets: string;
  coverImage: string;
  isFeatured?: boolean;
  companies: DynamicSubsidiary[];
}

export interface DynamicCertification {
  _id?: string;
  name: string;
  scope: string;
  issuer?: string;
  url?: string;
}

export interface DynamicGalleryItem {
  _id?: string;
  title: string;
  category: string;
  mediaType: 'image' | 'video' | 'document';
  url: string;
  youtubeId?: string;
  duration?: string;
  description?: string;
}

export interface DynamicNavLink {
  id: string;
  label: string;
  href: string;
  order: number;
  isEnabled: boolean;
  openInNewTab?: boolean;
}

export interface DynamicWebsiteSettings {
  siteName: string;
  tagline: string;
  logoUrl: string;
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
  navbarLinks: DynamicNavLink[];
  footerDescription: string;
  footerCopyright: string;
  footerLinks: { label: string; href: string }[];
}

export interface DynamicProduct {
  _id: string;
  name: string;
  slug: string;
  thumbnail: string;
  images?: { url: string; alt?: string }[];
  shortDescription: string;
  description: string;
  technicalSpecs?: { key: string; value: string }[];
  tags?: string[];
  brochureUrl?: string;
  status: string;
  isFeatured?: boolean;
  divisionId?: { _id: string; name: string; slug: string; shortTitle?: string } | null;
  subsidiaryId?: { _id: string; name: string; slug: string; websiteUrl?: string } | null;
  categoryId?: { _id: string; name: string; slug: string } | null;
}

export const FALLBACK_HERO_SLIDES: DynamicHeroSlide[] = HERO_SLIDES.map((s, idx) => ({
  _id: s.id,
  title: s.title,
  subtitle: s.subtitle,
  description: '',
  backgroundImage:
    typeof s.image === 'string'
      ? s.image
      : idx === 1
      ? '/images/division-foods.jpg'
      : idx === 2
      ? '/images/division-textiles.jpg'
      : idx === 3
      ? '/images/division-agro.jpg'
      : '/images/division-chemicals.jpg',
  ctaLabel: s.ctaLabel,
  ctaHref: s.ctaHref,
  order: idx,
  isEnabled: true,
  isActive: idx === 0,
  autoplayEnabled: true,
  autoplayIntervalMs: 6000,
  transitionDurationMs: 500,
}));

export const FALLBACK_DIVISIONS: DynamicDivision[] = BUSINESS_DIVISIONS.map((d, idx) => ({
  _id: d.id,
  name: d.title,
  slug:
    d.id === 'textiles'
      ? 'textile-apparel-division'
      : d.id === 'foods'
      ? 'food-frozen-seafood-division'
      : d.id === 'agro'
      ? 'agro-agriscience-division'
      : 'diversified-industries-division',
  indexLabel: d.indexLabel,
  shortTitle: d.shortTitle,
  tagline: d.tagline,
  summary: d.summary,
  markets: d.markets,
  coverImage:
    idx === 0
      ? '/images/division-textiles.jpg'
      : idx === 1
      ? '/images/division-foods.jpg'
      : idx === 2
      ? '/images/division-agro.jpg'
      : '/images/division-chemicals.jpg',
  companies: d.companies,
}));

export const FALLBACK_SETTINGS: DynamicWebsiteSettings = {
  siteName: 'Apex Holdings Limited',
  tagline: 'Diversified Management & Export Manufacturing Group · Dhaka, Bangladesh',
  logoUrl: '/images/apex-logo.png',
  faviconUrl: '/images/apex-logo.png',
  contactTitle: 'Connect With Our Group Management & Export Teams',
  contactDescription:
    'Reach out directly for export manufacturing partnerships, buyer compliance audits, industrial chemical supply, or career opportunities across our 15+ concerns.',
  officeAddress: CONTACT_INFO.address,
  phones: CONTACT_INFO.phones,
  emails: [CONTACT_INFO.email],
  mapEmbedUrl:
    'https://www.google.com/maps?q=Shanta+Skymark,+18+Gulshan+Avenue,+Dhaka+1212,+Bangladesh&output=embed',
  workingHours: CONTACT_INFO.hours,
  socialLinks: CONTACT_INFO.socials,
  navbarLinks: [
    { id: 'home', label: 'Home', href: '/', order: 0, isEnabled: true },
    { id: 'about', label: 'About Us', href: '/about', order: 1, isEnabled: true },
    { id: 'divisions', label: 'Our Businesses', href: '/divisions', order: 2, isEnabled: true },
    { id: 'products', label: 'Products', href: '/products', order: 3, isEnabled: true },
    { id: 'sustainability', label: 'Sustainability', href: '/sustainability', order: 4, isEnabled: true },
    { id: 'csr', label: 'CSR', href: '/csr', order: 5, isEnabled: true },
    { id: 'careers', label: 'Career', href: '/careers', order: 6, isEnabled: true },
    { id: 'contact', label: 'Contact', href: '/contact', order: 7, isEnabled: true },
  ],
  footerDescription:
    'Corporate management and governance group for export-oriented enterprises across Textiles & Apparel, Frozen & Convenience Foods, Agro Sciences, Specialty Chemicals, and Renewable Energy.',
  footerCopyright: 'Apex Holdings Limited. All Rights Reserved.',
  footerLinks: [
    { label: 'About Us', href: '/about' },
    { label: 'Our Businesses', href: '/divisions' },
    { label: 'Products', href: '/products' },
    { label: 'Sustainability', href: '/sustainability' },
    { label: 'CSR', href: '/csr' },
    { label: 'Careers', href: '/careers' },
    { label: 'Contact', href: '/contact' },
  ],
};

export const FALLBACK_STATS = KEY_STRENGTHS;
export const FALLBACK_PILLARS = SUSTAINABILITY_PILLARS;
export const FALLBACK_CERTIFICATIONS: DynamicCertification[] = CERTIFICATIONS;
export const FALLBACK_VIDEOS: DynamicGalleryItem[] = CORPORATE_VIDEOS.map((v) => ({
  _id: v.id,
  title: v.title,
  category: v.category,
  mediaType: 'video',
  url: `https://www.youtube.com/watch?v=${v.youtubeId}`,
  youtubeId: v.youtubeId,
  duration: v.duration,
  description: v.description,
}));
