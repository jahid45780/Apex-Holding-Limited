import type { Metadata } from 'next';
import StructuredDataScript from '@/components/StructuredDataScript';
import ProductDetailPageClient from '@/components/pages/ProductDetailPageClient';
import { getProductSeoData } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { metadata } = await getProductSeoData(slug);
  return metadata;
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { structuredData } = await getProductSeoData(slug);
  return (
    <>
      <StructuredDataScript json={structuredData} />
      <ProductDetailPageClient />
    </>
  );
}
