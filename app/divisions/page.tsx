import type { Metadata } from 'next';
import StructuredDataScript from '@/components/StructuredDataScript';
import DivisionsPageClient from '@/components/pages/DivisionsPageClient';
import { getPageSeoData } from '@/lib/seo';

export const dynamic = 'force-dynamic';

const DIVISIONS_DEFAULTS = {
  title: 'Our Businesses & Operating Divisions',
  description:
    'Explore diversified business divisions and export subsidiaries across Textiles & Apparels, Frozen Seafood, Agriscience, Specialty Chemicals, and Renewable Energy.',
  path: '/divisions',
  ogImage: '/images/division-textiles.jpg',
};

export async function generateMetadata(): Promise<Metadata> {
  const { metadata } = await getPageSeoData('divisions', DIVISIONS_DEFAULTS);
  return metadata;
}

export default async function DivisionsPage() {
  const { structuredData } = await getPageSeoData('divisions', DIVISIONS_DEFAULTS);
  return (
    <>
      <StructuredDataScript json={structuredData} />
      <DivisionsPageClient />
    </>
  );
}
