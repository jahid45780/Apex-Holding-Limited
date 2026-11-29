import type { MetadataRoute } from 'next';
import { connectDatabase } from '@/backend/src/config/db';
import { BusinessDivision } from '@/backend/src/models/BusinessDivision';
import { Product } from '@/backend/src/models/Product';
import { OFFLINE_PRODUCTS } from '@/backend/src/services/offlineFallback';
import { FALLBACK_DIVISIONS } from '@/lib/public-data';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.APP_URL?.replace(/\/$/, '') || 'https://apexholdings.com';
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, lastModified: now, changeFrequency: 'weekly', priority: 1.0 },
    { url: `${baseUrl}/about`, lastModified: now, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${baseUrl}/divisions`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${baseUrl}/products`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${baseUrl}/sustainability`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${baseUrl}/csr`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${baseUrl}/careers`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${baseUrl}/contact`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
  ];

  const divisionRoutes: MetadataRoute.Sitemap = [];
  const productRoutes: MetadataRoute.Sitemap = [];

  try {
    const connected = await connectDatabase();
    if (connected) {
      const [divisions, products] = await Promise.all([
        BusinessDivision.find({ isPublished: true }).select('slug updatedAt').lean(),
        Product.find({ status: 'published' }).select('slug updatedAt').lean(),
      ]);

      for (const div of divisions) {
        divisionRoutes.push({
          url: `${baseUrl}/divisions/${div.slug}`,
          lastModified: div.updatedAt ? new Date(div.updatedAt) : now,
          changeFrequency: 'weekly',
          priority: 0.85,
        });
      }

      for (const prod of products) {
        productRoutes.push({
          url: `${baseUrl}/products/${prod.slug}`,
          lastModified: prod.updatedAt ? new Date(prod.updatedAt) : now,
          changeFrequency: 'weekly',
          priority: 0.8,
        });
      }
    }
  } catch {
    // Fallback gracefully to known division slugs if DB is offline
  }

  if (divisionRoutes.length === 0) {
    for (const div of FALLBACK_DIVISIONS) {
      divisionRoutes.push({
        url: `${baseUrl}/divisions/${div.slug}`,
        lastModified: now,
        changeFrequency: 'monthly',
        priority: 0.85,
      });
    }
  }

  if (productRoutes.length === 0) {
    for (const prod of OFFLINE_PRODUCTS) {
      productRoutes.push({
        url: `${baseUrl}/products/${prod.slug}`,
        lastModified: now,
        changeFrequency: 'monthly',
        priority: 0.8,
      });
    }
  }

  return [...staticRoutes, ...divisionRoutes, ...productRoutes];
}
