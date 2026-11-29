import type { Metadata } from 'next';
import StructuredDataScript from '@/components/StructuredDataScript';
import SustainabilityPageClient from '@/components/pages/SustainabilityPageClient';
import { getPageSeoData } from '@/lib/seo';

export const dynamic = 'force-dynamic';

const SUSTAINABILITY_DEFAULTS = {
  title: 'Sustainability & Green Manufacturing',
  description:
    'Environmental stewardship, biological ETP operations, GRS fiber circularity, OEKO-TEX, WRAP, BSCI, and LEED-aligned compliance across Apex Holdings Limited.',
  path: '/sustainability',
  ogImage: '/images/division-chemicals.jpg',
};

export async function generateMetadata(): Promise<Metadata> {
  const { metadata } = await getPageSeoData('sustainability', SUSTAINABILITY_DEFAULTS);
  return metadata;
}

export default async function SustainabilityPage() {
  const { structuredData } = await getPageSeoData('sustainability', SUSTAINABILITY_DEFAULTS);
  return (
    <>
      <StructuredDataScript json={structuredData} />
      <SustainabilityPageClient />
    </>
  );
}
