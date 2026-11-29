import type { Metadata } from 'next';
import StructuredDataScript from '@/components/StructuredDataScript';
import ContactPageClient from '@/components/pages/ContactPageClient';
import { getPageSeoData } from '@/lib/seo';

export const dynamic = 'force-dynamic';

const CONTACT_DEFAULTS = {
  title: 'Contact Corporate Headquarters & Export Desk',
  description:
    'Contact Apex Holdings Limited at Shanta Skymark, 18 Gulshan Avenue, Dhaka for B2B partnerships, sourcing inquiries, and corporate communications.',
  path: '/contact',
  ogImage: '/images/hero-tower.jpg',
};

export async function generateMetadata(): Promise<Metadata> {
  const { metadata } = await getPageSeoData('contact', CONTACT_DEFAULTS);
  return metadata;
}

export default async function ContactPage() {
  const { structuredData } = await getPageSeoData('contact', CONTACT_DEFAULTS);
  return (
    <>
      <StructuredDataScript json={structuredData} />
      <ContactPageClient />
    </>
  );
}
