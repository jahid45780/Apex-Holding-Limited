import type { Metadata } from 'next';
import StructuredDataScript from '@/components/StructuredDataScript';
import AboutPageClient from '@/components/pages/AboutPageClient';
import { getPageSeoData } from '@/lib/seo';

export const dynamic = 'force-dynamic';

const ABOUT_DEFAULTS = {
  title: 'About Apex Holdings Limited',
  description:
    'Corporate profile, history since 1980, executive leadership, compliance milestones, and global manufacturing footprint of Apex Holdings Limited.',
  path: '/about',
  ogImage: '/images/hero-tower.jpg',
};

export async function generateMetadata(): Promise<Metadata> {
  const { metadata } = await getPageSeoData('about', ABOUT_DEFAULTS);
  return metadata;
}

export default async function AboutPage() {
  const { structuredData } = await getPageSeoData('about', ABOUT_DEFAULTS);
  return (
    <>
      <StructuredDataScript json={structuredData} />
      <AboutPageClient />
    </>
  );
}
