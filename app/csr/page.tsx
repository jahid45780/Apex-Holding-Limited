import type { Metadata } from 'next';
import StructuredDataScript from '@/components/StructuredDataScript';
import CsrPageClient from '@/components/pages/CsrPageClient';
import { getPageSeoData } from '@/lib/seo';

export const dynamic = 'force-dynamic';

const CSR_DEFAULTS = {
  title: 'Corporate Social Responsibility & Workforce Welfare',
  description:
    'ILO Fair Wage Method collaboration, certified factory daycare centers, on-site healthcare, and annual reforestation initiatives at Apex Holdings Limited.',
  path: '/csr',
  ogImage: '/images/division-agro.jpg',
};

export async function generateMetadata(): Promise<Metadata> {
  const { metadata } = await getPageSeoData('csr', CSR_DEFAULTS);
  return metadata;
}

export default async function CsrPage() {
  const { structuredData } = await getPageSeoData('csr', CSR_DEFAULTS);
  return (
    <>
      <StructuredDataScript json={structuredData} />
      <CsrPageClient />
    </>
  );
}
