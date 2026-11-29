import type { Metadata } from 'next';
import { connectDatabase } from '@/backend/src/config/db';
import { BusinessDivision } from '@/backend/src/models/BusinessDivision';
import { Product } from '@/backend/src/models/Product';
import { SEOSettings } from '@/backend/src/models/SEOSettings';
import { OFFLINE_PRODUCTS } from '@/backend/src/services/offlineFallback';
import { FALLBACK_DIVISIONS } from '@/lib/public-data';

const appUrl = (process.env.APP_URL || 'https://apexholdings.com').replace(/\/$/, '');

interface PageSeoDefaults {
  title: string;
  description: string;
  path: string;
  ogImage?: string;
}

interface SeoRecord {
  title?: string;
  metaDescription?: string;
  keywords?: string[];
  canonicalUrl?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  twitterCard?: 'summary' | 'summary_large_image';
  robotsIndex?: boolean;
  robotsFollow?: boolean;
  structuredDataJson?: string;
}

function formatTitle(rawTitle: string): Metadata['title'] {
  if (!rawTitle) return 'Apex Holdings Limited';
  if (/apex holdings/i.test(rawTitle)) {
    return { absolute: rawTitle };
  }
  return rawTitle;
}

function buildMetadata(seo: SeoRecord | null, defaults: PageSeoDefaults): Metadata {
  const titleText = seo?.title?.trim() || defaults.title;
  const descriptionText = seo?.metaDescription?.trim() || defaults.description;
  const canonical = seo?.canonicalUrl?.trim() || `${appUrl}${defaults.path}`;
  const ogTitleText = seo?.ogTitle?.trim() || titleText;
  const ogDescriptionText = seo?.ogDescription?.trim() || descriptionText;
  const ogImageUrl = seo?.ogImage?.trim() || defaults.ogImage || '/images/hero-tower.jpg';

  return {
    title: formatTitle(titleText),
    description: descriptionText,
    ...(seo?.keywords?.length ? { keywords: seo.keywords } : {}),
    alternates: {
      canonical,
    },
    openGraph: {
      title: ogTitleText,
      description: ogDescriptionText,
      type: 'website',
      url: canonical,
      siteName: 'Apex Holdings Limited',
      images: [{ url: ogImageUrl, width: 1200, height: 630, alt: ogTitleText }],
    },
    twitter: {
      card: seo?.twitterCard || 'summary_large_image',
      title: ogTitleText,
      description: ogDescriptionText,
      images: [ogImageUrl],
    },
    robots: seo
      ? {
          index: seo.robotsIndex !== false,
          follow: seo.robotsFollow !== false,
        }
      : { index: true, follow: true },
  };
}

export function sanitizeJsonLd(raw?: string | null): string | null {
  if (!raw || !raw.trim()) return null;
  try {
    const parsed = JSON.parse(raw);
    return JSON.stringify(parsed).replace(/</g, '\\u003c');
  } catch {
    return null;
  }
}

export async function getPageSeoData(
  pageKey: string,
  defaults: PageSeoDefaults
): Promise<{ metadata: Metadata; structuredData: string | null }> {
  let seoDoc: SeoRecord | null = null;
  try {
    const connected = await connectDatabase();
    if (connected) {
      seoDoc = (await SEOSettings.findOne({ pageKey: pageKey.toLowerCase() }).lean()) as SeoRecord | null;
    }
  } catch {
    // Graceful fallback when MongoDB is unavailable
  }

  return {
    metadata: buildMetadata(seoDoc, defaults),
    structuredData: sanitizeJsonLd(seoDoc?.structuredDataJson),
  };
}

export async function getPageSeoMetadata(
  pageKey: string,
  defaults: PageSeoDefaults
): Promise<Metadata> {
  const { metadata } = await getPageSeoData(pageKey, defaults);
  return metadata;
}

interface DivisionSeoLean {
  name?: string;
  tagline?: string;
  summary?: string;
  coverImage?: string;
  seo?: { title?: string; description?: string; keywords?: string[] };
}

interface ProductSeoLean {
  name?: string;
  shortDescription?: string;
  thumbnail?: string;
  tags?: string[];
  seo?: { title?: string; description?: string; keywords?: string[] };
}

export async function getDivisionSeoData(slug: string): Promise<{
  metadata: Metadata;
  structuredData: string | null;
}> {
  let seoDoc: SeoRecord | null = null;
  let divDoc: DivisionSeoLean | null = null;

  try {
    const connected = await connectDatabase();
    if (connected) {
      const [foundDiv, foundSeo] = await Promise.all([
        BusinessDivision.findOne({ slug: slug.toLowerCase(), isPublished: true }).lean<DivisionSeoLean>(),
        SEOSettings.findOne({ pageKey: `division:${slug.toLowerCase()}` }).lean<SeoRecord>(),
      ]);
      divDoc = foundDiv;
      seoDoc = foundSeo;
    }
  } catch {
    // Graceful fallback
  }

  const fallbackDiv = FALLBACK_DIVISIONS.find((d) => d.slug === slug);
  const title =
    seoDoc?.title?.trim() ||
    divDoc?.seo?.title?.trim() ||
    divDoc?.name ||
    fallbackDiv?.name ||
    'Business Division';
  const description =
    seoDoc?.metaDescription?.trim() ||
    divDoc?.seo?.description?.trim() ||
    divDoc?.summary ||
    fallbackDiv?.summary ||
    'Operating division and manufacturing subsidiaries of Apex Holdings Limited.';
  const ogImage =
    seoDoc?.ogImage?.trim() ||
    divDoc?.coverImage ||
    fallbackDiv?.coverImage ||
    '/images/division-textiles.jpg';
  const keywords = seoDoc?.keywords?.length
    ? seoDoc.keywords
    : divDoc?.seo?.keywords?.length
    ? divDoc.seo.keywords
    : undefined;

  return {
    metadata: buildMetadata(
      {
        ...seoDoc,
        title,
        metaDescription: description,
        keywords,
        ogImage,
      },
      {
        title,
        description,
        path: `/divisions/${slug}`,
        ogImage,
      }
    ),
    structuredData: sanitizeJsonLd(seoDoc?.structuredDataJson),
  };
}

export async function getProductSeoData(slug: string): Promise<{
  metadata: Metadata;
  structuredData: string | null;
}> {
  let seoDoc: SeoRecord | null = null;
  let prodDoc: ProductSeoLean | null = null;

  try {
    const connected = await connectDatabase();
    if (connected) {
      const [foundProd, foundSeo] = await Promise.all([
        Product.findOne({ slug: slug.toLowerCase(), status: 'published' }).lean<ProductSeoLean>(),
        SEOSettings.findOne({ pageKey: `product:${slug.toLowerCase()}` }).lean<SeoRecord>(),
      ]);
      prodDoc = foundProd;
      seoDoc = foundSeo;
    }
  } catch {
    // Graceful fallback
  }

  const fallbackProd = OFFLINE_PRODUCTS.find((p) => p.slug === slug);
  const title =
    seoDoc?.title?.trim() ||
    prodDoc?.seo?.title?.trim() ||
    prodDoc?.name ||
    fallbackProd?.name ||
    'Export Product';
  const description =
    seoDoc?.metaDescription?.trim() ||
    prodDoc?.seo?.description?.trim() ||
    prodDoc?.shortDescription ||
    fallbackProd?.shortDescription ||
    'B2B manufacturing product specifications and sourcing portfolio from Apex Holdings Limited.';
  const ogImage =
    seoDoc?.ogImage?.trim() ||
    prodDoc?.thumbnail ||
    fallbackProd?.thumbnail ||
    '/images/division-textiles.jpg';
  const keywords = seoDoc?.keywords?.length
    ? seoDoc.keywords
    : prodDoc?.seo?.keywords?.length
    ? prodDoc.seo.keywords
    : prodDoc?.tags || fallbackProd?.tags;

  return {
    metadata: buildMetadata(
      {
        ...seoDoc,
        title,
        metaDescription: description,
        keywords,
        ogImage,
      },
      {
        title,
        description,
        path: `/products/${slug}`,
        ogImage,
      }
    ),
    structuredData: sanitizeJsonLd(seoDoc?.structuredDataJson),
  };
}
