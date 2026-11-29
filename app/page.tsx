import type { Metadata } from 'next';
import ApexSiteClient from '@/components/ApexSiteClient';
import StructuredDataScript from '@/components/StructuredDataScript';
import { getPageSeoData } from '@/lib/seo';

export const dynamic = 'force-dynamic';

const HOME_DEFAULTS = {
  title: 'Apex Holdings Limited | Diversified Manufacturing & Export Group, Bangladesh',
  description:
    'Apex Holdings Limited manages export-oriented manufacturing and service enterprises across Textiles & Apparel, Frozen & Convenience Foods, Agro Sciences, Specialty Chemicals, and Renewable Energy.',
  path: '/',
  ogImage: '/images/hero-tower.jpg',
};

export async function generateMetadata(): Promise<Metadata> {
  const { metadata } = await getPageSeoData('home', HOME_DEFAULTS);
  return metadata;
}

export default async function HomePage() {
  const { structuredData } = await getPageSeoData('home', HOME_DEFAULTS);
  return (
    <>
      <StructuredDataScript json={structuredData} />
      <ApexSiteClient />
    </>
  );
}
