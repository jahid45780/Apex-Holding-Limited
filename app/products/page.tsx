import type { Metadata } from 'next';
import StructuredDataScript from '@/components/StructuredDataScript';
import ProductsPageClient from '@/components/pages/ProductsPageClient';
import { getPageSeoData } from '@/lib/seo';

export const dynamic = 'force-dynamic';

const PRODUCTS_DEFAULTS = {
  title: 'Export Product & Manufacturing Catalog',
  description:
    'Search certified apparel programs, cold-chain frozen seafood, agro-science inputs, and ZDHC-compliant specialty chemicals from Apex Holdings Limited.',
  path: '/products',
  ogImage: '/images/division-textiles.jpg',
};

export async function generateMetadata(): Promise<Metadata> {
  const { metadata } = await getPageSeoData('products', PRODUCTS_DEFAULTS);
  return metadata;
}

export default async function ProductsPage() {
  const { structuredData } = await getPageSeoData('products', PRODUCTS_DEFAULTS);
  return (
    <>
      <StructuredDataScript json={structuredData} />
      <ProductsPageClient />
    </>
  );
}
