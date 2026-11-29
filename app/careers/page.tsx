import type { Metadata } from 'next';
import StructuredDataScript from '@/components/StructuredDataScript';
import CareersPageClient from '@/components/pages/CareersPageClient';
import { getPageSeoData } from '@/lib/seo';

export const dynamic = 'force-dynamic';

const CAREERS_DEFAULTS = {
  title: 'Careers & Talent Acquisition',
  description:
    'Join 22,000+ professionals across Apex Holdings Limited manufacturing units and corporate head office in Bangladesh.',
  path: '/careers',
  ogImage: '/images/hero-tower.jpg',
};

export async function generateMetadata(): Promise<Metadata> {
  const { metadata } = await getPageSeoData('careers', CAREERS_DEFAULTS);
  return metadata;
}

export default async function CareersPage() {
  const { structuredData } = await getPageSeoData('careers', CAREERS_DEFAULTS);
  return (
    <>
      <StructuredDataScript json={structuredData} />
      <CareersPageClient />
    </>
  );
}
