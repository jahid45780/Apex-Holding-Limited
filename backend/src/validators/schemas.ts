import { z } from 'zod';
import { isSafeHttpUrl } from '../middleware/sanitize';

const safeUrl = z
  .string()
  .trim()
  .refine((val) => isSafeHttpUrl(val), { message: 'URL must use http, https, or relative / path.' });

export const loginSchema = z.object({
  email: z.string().trim().email('Valid email is required.'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
});

export const setupAdminSchema = z.object({
  name: z.string().trim().min(2, 'Full name is required.'),
  email: z.string().trim().email('Valid email is required.'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters.')
    .max(128, 'Password is too long.'),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required.'),
  newPassword: z.string().min(8, 'New password must be at least 8 characters.'),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Valid email is required.'),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(10, 'Reset token is required.'),
  newPassword: z.string().min(8, 'New password must be at least 8 characters.'),
});

export const createAdminUserSchema = z.object({
  name: z.string().trim().min(2),
  email: z.string().trim().email(),
  password: z.string().min(8),
  role: z.enum(['super_admin', 'editor', 'moderator', 'viewer']).default('editor'),
  designation: z.string().trim().optional().default('CMS Editor'),
});

export const updateAdminUserSchema = z.object({
  name: z.string().trim().min(2).optional(),
  role: z.enum(['super_admin', 'editor', 'moderator', 'viewer']).optional(),
  status: z.enum(['active', 'suspended']).optional(),
  designation: z.string().trim().optional(),
});

export const heroSlideSchema = z.object({
  title: z.string().trim().min(2, 'Slide title is required.'),
  subtitle: z.string().trim().optional().default(''),
  description: z.string().trim().optional().default(''),
  backgroundImage: safeUrl.refine((v) => v.length > 0, 'Background image is required.'),
  backgroundPublicId: z.string().optional().default(''),
  mobileImage: safeUrl.optional().default(''),
  mobilePublicId: z.string().optional().default(''),
  ctaLabel: z.string().trim().optional().default('Explore Our Businesses'),
  ctaHref: safeUrl.optional().default('#divisions'),
  order: z.coerce.number().int().min(0).default(0),
  isEnabled: z.boolean().default(true),
  isActive: z.boolean().default(false),
  autoplayEnabled: z.boolean().default(true),
  autoplayIntervalMs: z.coerce.number().int().min(2000).max(30000).default(6000),
  transitionDurationMs: z.coerce.number().int().min(150).max(3000).default(500),
});

export const divisionSchema = z.object({
  name: z.string().trim().min(2, 'Division name is required.'),
  slug: z.string().trim().optional(),
  indexLabel: z.string().trim().optional().default('01.'),
  shortTitle: z.string().trim().min(2, 'Short title is required.'),
  tagline: z.string().trim().optional().default(''),
  summary: z.string().trim().min(5, 'Summary is required.'),
  description: z.string().trim().optional().default(''),
  markets: z.string().trim().optional().default(''),
  coverImage: safeUrl.optional().default('/images/division-textiles.jpg'),
  coverPublicId: z.string().optional().default(''),
  gallery: z
    .array(
      z.object({
        url: safeUrl,
        publicId: z.string().optional().default(''),
        caption: z.string().optional().default(''),
      })
    )
    .optional()
    .default([]),
  isFeatured: z.boolean().default(false),
  order: z.coerce.number().int().min(0).default(0),
  isPublished: z.boolean().default(true),
  seo: z
    .object({
      title: z.string().optional().default(''),
      description: z.string().optional().default(''),
      keywords: z.array(z.string()).optional().default([]),
    })
    .optional(),
});

export const subsidiarySchema = z.object({
  divisionId: z.string().min(1, 'Division ID is required.'),
  name: z.string().trim().min(2, 'Company name is required.'),
  slug: z.string().trim().optional(),
  established: z.string().trim().optional().default(''),
  focus: z.string().trim().min(2, 'Primary focus is required.'),
  description: z.string().trim().min(5, 'Description is required.'),
  websiteUrl: safeUrl.optional().default(''),
  factoryInfo: z.string().trim().optional().default(''),
  productionCapacity: z.string().trim().optional().default(''),
  certifications: z.array(z.string()).optional().default([]),
  capabilities: z.array(z.string()).optional().default([]),
  coverImage: safeUrl.optional().default(''),
  coverPublicId: z.string().optional().default(''),
  isPublicListed: z.boolean().default(false),
  order: z.coerce.number().int().min(0).default(0),
  isPublished: z.boolean().default(true),
});

export const productCategorySchema = z.object({
  name: z.string().trim().min(2),
  slug: z.string().trim().optional(),
  description: z.string().trim().optional().default(''),
  order: z.coerce.number().int().min(0).default(0),
  isPublished: z.boolean().default(true),
});

export const productSchema = z.object({
  name: z.string().trim().min(2, 'Product name is required.'),
  slug: z.string().trim().optional(),
  divisionId: z.string().min(1, 'Division is required.'),
  subsidiaryId: z.string().optional().nullable(),
  categoryId: z.string().optional().nullable(),
  thumbnail: safeUrl.optional().default('/images/division-textiles.jpg'),
  thumbnailPublicId: z.string().optional().default(''),
  images: z
    .array(
      z.object({
        url: safeUrl,
        publicId: z.string().optional().default(''),
        alt: z.string().optional().default(''),
      })
    )
    .optional()
    .default([]),
  shortDescription: z.string().trim().min(5, 'Short description is required.'),
  description: z.string().trim().min(5, 'Description is required.'),
  technicalSpecs: z
    .array(
      z.object({
        key: z.string().trim().min(1),
        value: z.string().trim().min(1),
      })
    )
    .optional()
    .default([]),
  tags: z.array(z.string()).optional().default([]),
  brochureUrl: safeUrl.optional().default(''),
  brochurePublicId: z.string().optional().default(''),
  status: z.enum(['draft', 'published', 'archived']).default('published'),
  isFeatured: z.boolean().default(false),
  order: z.coerce.number().int().min(0).default(0),
  seo: z
    .object({
      title: z.string().optional().default(''),
      description: z.string().optional().default(''),
      keywords: z.array(z.string()).optional().default([]),
    })
    .optional(),
});

export const serviceSchema = z.object({
  divisionId: z.string().optional().nullable(),
  title: z.string().trim().min(2),
  slug: z.string().trim().optional(),
  summary: z.string().trim().min(5),
  description: z.string().trim().optional().default(''),
  deliverables: z.array(z.string()).optional().default([]),
  imageUrl: safeUrl.optional().default(''),
  imagePublicId: z.string().optional().default(''),
  order: z.coerce.number().int().min(0).default(0),
  isPublished: z.boolean().default(true),
});

export const certificationSchema = z.object({
  name: z.string().trim().min(1),
  scope: z.string().trim().min(2),
  issuer: z.string().trim().optional().default(''),
  code: z.string().trim().optional().default(''),
  url: safeUrl.optional().default(''),
  badgeUrl: safeUrl.optional().default(''),
  badgePublicId: z.string().optional().default(''),
  order: z.coerce.number().int().min(0).default(0),
  isPublished: z.boolean().default(true),
});

export const teamMemberSchema = z.object({
  name: z.string().trim().min(2),
  designation: z.string().trim().min(2),
  department: z.string().trim().optional().default('Executive Leadership'),
  profileImage: safeUrl.optional().default(''),
  profilePublicId: z.string().optional().default(''),
  biography: z.string().trim().optional().default(''),
  socialLinks: z
    .object({
      linkedin: safeUrl.optional().default(''),
      email: z.string().trim().optional().default(''),
    })
    .optional(),
  order: z.coerce.number().int().min(0).default(0),
  isPublished: z.boolean().default(true),
});

export const careerSchema = z.object({
  title: z.string().trim().min(2),
  slug: z.string().trim().optional(),
  department: z.string().trim().min(2),
  employmentType: z.enum(['Full-Time', 'Part-Time', 'Contract', 'Internship']).default('Full-Time'),
  location: z.string().trim().optional().default('Dhaka, Bangladesh'),
  description: z.string().trim().min(10),
  requirements: z.array(z.string()).optional().default([]),
  deadline: z.string().optional().nullable(),
  status: z.enum(['open', 'closed', 'draft']).default('open'),
  isPublished: z.boolean().default(true),
});

export const contactInquiryPublicSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required.'),
  companyName: z.string().trim().optional().default(''),
  email: z.string().trim().email('Valid email address is required.'),
  phone: z.string().trim().optional().default(''),
  country: z.string().trim().optional().default(''),
  inquiryType: z.string().trim().optional().default('B2B Partnership'),
  interestedDivision: z.string().trim().optional().default(''),
  interestedProduct: z.string().trim().optional().default(''),
  subject: z.string().trim().optional().default(''),
  message: z.string().trim().min(10, 'Message must be at least 10 characters.'),
});

export const contactInquiryAdminUpdateSchema = z.object({
  status: z.enum(['New', 'In Progress', 'Contacted', 'Completed', 'Rejected']).optional(),
  adminNotes: z.string().optional(),
});

export const testimonialSchema = z.object({
  authorName: z.string().trim().min(2),
  role: z.string().trim().min(2),
  company: z.string().trim().min(2),
  divisionName: z.string().trim().optional().default(''),
  quote: z.string().trim().min(10),
  avatarUrl: safeUrl.optional().default(''),
  avatarPublicId: z.string().optional().default(''),
  rating: z.coerce.number().int().min(1).max(5).default(5),
  order: z.coerce.number().int().min(0).default(0),
  isPublished: z.boolean().default(true),
});

export const gallerySchema = z.object({
  title: z.string().trim().min(2),
  category: z.string().trim().optional().default('Corporate Operations'),
  mediaType: z.enum(['image', 'video', 'document']).default('image'),
  url: safeUrl,
  publicId: z.string().optional().default(''),
  youtubeId: z.string().trim().optional().default(''),
  duration: z.string().trim().optional().default(''),
  description: z.string().trim().optional().default(''),
  order: z.coerce.number().int().min(0).default(0),
  isPublished: z.boolean().default(true),
});

export const trackingSettingsSchema = z.object({
  gtmEnabled: z.boolean().default(false),
  gtmContainerId: z
    .string()
    .trim()
    .refine((v) => !v || /^GTM-[A-Z0-9]{4,12}$/i.test(v), {
      message: 'GTM Container ID must match format GTM-XXXXXXX.',
    })
    .default(''),
  ga4Enabled: z.boolean().default(false),
  ga4MeasurementId: z
    .string()
    .trim()
    .refine((v) => !v || /^G-[A-Z0-9]{6,14}$/i.test(v), {
      message: 'GA4 Measurement ID must match format G-XXXXXXXXXX.',
    })
    .default(''),
  preferGtmOverDirectGa4: z.boolean().default(true),
  ga4TrackPageViews: z.boolean().default(true),
  ga4TrackEvents: z
    .object({
      contactFormSubmission: z.boolean().default(true),
      productView: z.boolean().default(true),
      divisionView: z.boolean().default(true),
      ctaClick: z.boolean().default(true),
      brochureDownload: z.boolean().default(true),
    })
    .optional(),
  metaPixelEnabled: z.boolean().default(false),
  metaPixelId: z
    .string()
    .trim()
    .refine((v) => !v || /^\d{10,20}$/.test(v), {
      message: 'Meta Pixel ID must be a 10–20 digit numeric ID.',
    })
    .default(''),
  metaStandardEvents: z
    .object({
      pageView: z.boolean().default(true),
      viewContent: z.boolean().default(true),
      contact: z.boolean().default(true),
      lead: z.boolean().default(true),
      completeRegistration: z.boolean().default(false),
    })
    .optional(),
  metaCustomEvents: z
    .array(
      z.object({
        name: z.string().trim().min(1),
        trigger: z.string().trim().optional().default(''),
        isEnabled: z.boolean().default(true),
      })
    )
    .optional()
    .default([]),
  requireCookieConsent: z.boolean().default(true),
});

export const seoSettingsSchema = z.object({
  pageKey: z.string().trim().min(1),
  slug: z.string().trim().min(1),
  title: z.string().trim().min(2),
  metaDescription: z.string().trim().optional().default(''),
  keywords: z.array(z.string()).optional().default([]),
  canonicalUrl: safeUrl.optional().default(''),
  ogTitle: z.string().trim().optional().default(''),
  ogDescription: z.string().trim().optional().default(''),
  ogImage: safeUrl.optional().default(''),
  twitterCard: z.enum(['summary', 'summary_large_image']).default('summary_large_image'),
  robotsIndex: z.boolean().default(true),
  robotsFollow: z.boolean().default(true),
  structuredDataJson: z.string().optional().default(''),
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2, 'Full name must be at least 2 characters.').optional(),
  designation: z.string().trim().max(120).optional(),
  avatarUrl: safeUrl.optional(),
});

export const aboutSchema = z.object({
  heroTitle: z.string().trim().min(2, 'Hero title is required.'),
  heroSubtitle: z.string().trim().optional().default(''),
  heroImage: safeUrl.optional().default('/images/hero-tower.jpg'),
  introduction: z.string().trim().min(5, 'Introduction is required.'),
  history: z.string().trim().optional().default(''),
  overview: z.string().trim().optional().default(''),
  mission: z.string().trim().optional().default(''),
  vision: z.string().trim().optional().default(''),
  coreValues: z
    .array(
      z.object({
        title: z.string().trim().min(1),
        description: z.string().trim().optional().default(''),
        order: z.coerce.number().int().min(0).default(0),
        isPublished: z.boolean().default(true),
      })
    )
    .optional()
    .default([]),
  statistics: z
    .array(
      z.object({
        value: z.string().trim().min(1),
        label: z.string().trim().min(1),
        context: z.string().trim().optional().default(''),
        order: z.coerce.number().int().min(0).default(0),
        isPublished: z.boolean().default(true),
      })
    )
    .optional()
    .default([]),
  timeline: z
    .array(
      z.object({
        year: z.string().trim().min(1),
        title: z.string().trim().min(1),
        description: z.string().trim().optional().default(''),
        order: z.coerce.number().int().min(0).default(0),
        isPublished: z.boolean().default(true),
      })
    )
    .optional()
    .default([]),
  achievements: z
    .array(
      z.object({
        title: z.string().trim().min(1),
        year: z.string().trim().optional().default(''),
        description: z.string().trim().optional().default(''),
        order: z.coerce.number().int().min(0).default(0),
        isPublished: z.boolean().default(true),
      })
    )
    .optional()
    .default([]),
  corporateImages: z
    .array(
      z.object({
        title: z.string().trim().optional().default(''),
        url: safeUrl.refine((v) => v.length > 0, 'Image URL is required.'),
        publicId: z.string().optional().default(''),
        caption: z.string().trim().optional().default(''),
        order: z.coerce.number().int().min(0).default(0),
        isPublished: z.boolean().default(true),
      })
    )
    .optional()
    .default([]),
  isPublished: z.boolean().default(true),
});

export const sustainabilitySchema = z.object({
  overview: z.string().trim().min(5, 'Overview is required.'),
  greenManufacturing: z.string().trim().optional().default(''),
  initiatives: z
    .array(
      z.object({
        index: z.string().trim().optional().default('01.'),
        title: z.string().trim().min(1),
        summary: z.string().trim().min(1),
        highlights: z.array(z.string().trim()).optional().default([]),
        order: z.coerce.number().int().min(0).default(0),
        isPublished: z.boolean().default(true),
      })
    )
    .optional()
    .default([]),
  images: z
    .array(
      z.object({
        url: safeUrl.refine((v) => v.length > 0, 'Image URL is required.'),
        publicId: z.string().optional().default(''),
        caption: z.string().trim().optional().default(''),
      })
    )
    .optional()
    .default([]),
  reports: z
    .array(
      z.object({
        title: z.string().trim().min(1),
        year: z.string().trim().optional().default(''),
        url: safeUrl.refine((v) => v.length > 0, 'Report URL is required.'),
        publicId: z.string().optional().default(''),
      })
    )
    .optional()
    .default([]),
  isPublished: z.boolean().default(true),
});

export const csrSchema = z.object({
  introduction: z.string().trim().min(5, 'CSR introduction is required.'),
  activities: z
    .array(
      z.object({
        title: z.string().trim().min(1),
        category: z.string().trim().optional().default('Community & Workforce'),
        impactMetric: z.string().trim().optional().default(''),
        description: z.string().trim().min(1),
        order: z.coerce.number().int().min(0).default(0),
        isPublished: z.boolean().default(true),
      })
    )
    .optional()
    .default([]),
  socialInitiatives: z
    .array(
      z.object({
        title: z.string().trim().min(1),
        partner: z.string().trim().optional().default(''),
        description: z.string().trim().min(1),
        order: z.coerce.number().int().min(0).default(0),
        isPublished: z.boolean().default(true),
      })
    )
    .optional()
    .default([]),
  gallery: z
    .array(
      z.object({
        url: safeUrl.refine((v) => v.length > 0, 'Image URL is required.'),
        publicId: z.string().optional().default(''),
        caption: z.string().trim().optional().default(''),
      })
    )
    .optional()
    .default([]),
  reports: z
    .array(
      z.object({
        title: z.string().trim().min(1),
        year: z.string().trim().optional().default(''),
        url: safeUrl.refine((v) => v.length > 0, 'Report URL is required.'),
        publicId: z.string().optional().default(''),
      })
    )
    .optional()
    .default([]),
  isPublished: z.boolean().default(true),
});

export const websiteSettingsSchema = z.object({
  siteName: z.string().trim().min(2).optional(),
  tagline: z.string().trim().optional(),
  logoUrl: safeUrl.optional(),
  logoPublicId: z.string().optional(),
  faviconUrl: safeUrl.optional(),
  contactTitle: z.string().trim().optional(),
  contactDescription: z.string().trim().optional(),
  officeAddress: z.string().trim().optional(),
  phones: z.array(z.string().trim()).optional(),
  emails: z.array(z.string().trim()).optional(),
  mapEmbedUrl: safeUrl.optional(),
  workingHours: z.string().trim().optional(),
  socialLinks: z
    .object({
      linkedin: safeUrl.optional().default(''),
      facebook: safeUrl.optional().default(''),
      instagram: safeUrl.optional().default(''),
      youtube: safeUrl.optional().default(''),
      twitter: safeUrl.optional().default(''),
    })
    .optional(),
  navbarLinks: z
    .array(
      z.object({
        id: z.string().trim().min(1),
        label: z.string().trim().min(1),
        href: safeUrl.refine((v) => v.length > 0, 'Navbar href is required.'),
        order: z.coerce.number().int().min(0).default(0),
        isEnabled: z.boolean().default(true),
        openInNewTab: z.boolean().optional().default(false),
      })
    )
    .optional(),
  footerDescription: z.string().trim().optional(),
  footerCopyright: z.string().trim().optional(),
  footerLinks: z
    .array(
      z.object({
        label: z.string().trim().min(1),
        href: safeUrl.refine((v) => v.length > 0, 'Footer href is required.'),
      })
    )
    .optional(),
});

export const jobApplicationUpdateSchema = z.object({
  status: z.enum(['new', 'reviewing', 'shortlisted', 'interviewed', 'rejected', 'hired']).optional(),
  adminNotes: z.string().optional(),
});

export const mediaDeleteSchema = z.object({
  publicId: z.string().trim().min(1, 'publicId is required.'),
  resourceType: z.enum(['image', 'raw', 'video']).optional().default('image'),
});
