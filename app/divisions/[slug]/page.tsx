import type { Metadata } from 'next';
import StructuredDataScript from '@/components/StructuredDataScript';
import DivisionDetailPageClient from '@/components/pages/DivisionDetailPageClient';
import { getDivisionSeoData } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { metadata } = await getDivisionSeoData(slug);
  return metadata;
}

export default async function DivisionDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { structuredData } = await getDivisionSeoData(slug);
  return (
    <>
      <StructuredDataScript json={structuredData} />
      <DivisionDetailPageClient />
    </>
  );
}
