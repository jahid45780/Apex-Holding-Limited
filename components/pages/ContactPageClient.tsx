'use client';

import { Suspense, useCallback, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import PublicPageShell from '@/components/PublicPageShell';
import ServiceHubSection, { type HubTab } from '@/components/ServiceHubSection';
import {
  FALLBACK_DIVISIONS,
  FALLBACK_SETTINGS,
  type DynamicDivision,
  type DynamicWebsiteSettings,
} from '@/lib/public-data';

function ContactPageContent() {
  const searchParams = useSearchParams();
  const initialDivision = searchParams?.get('division') || FALLBACK_DIVISIONS[0].name;
  const initialProduct = searchParams?.get('product') || '';

  const [settings, setSettings] = useState<DynamicWebsiteSettings>(FALLBACK_SETTINGS);
  const [divisions, setDivisions] = useState<DynamicDivision[]>(FALLBACK_DIVISIONS);
  const [activeTab, setActiveTab] = useState<HubTab>('partnership');
  const [division, setDivision] = useState(initialDivision);
  const [unit, setUnit] = useState(initialProduct);
  const [inquirySubmitted, setInquirySubmitted] = useState(false);

  const handleSettingsLoaded = useCallback((loaded: DynamicWebsiteSettings) => {
    setSettings(loaded);
  }, []);

  const handleDivisionsLoaded = useCallback((loaded: DynamicDivision[]) => {
    setDivisions(loaded);
  }, []);

  const safeMapUrl =
    settings.mapEmbedUrl && /^https:\/\/www\.google\.com\/maps/i.test(settings.mapEmbedUrl)
      ? settings.mapEmbedUrl
      : '';

  return (
    <PublicPageShell
      onSettingsLoaded={handleSettingsLoaded}
      onDivisionsLoaded={handleDivisionsLoaded}
    >
      <section className="border-b border-slate-200 bg-slate-50 py-14 dark:border-slate-800 dark:bg-slate-900/50">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-400">
            Corporate Headquarters &amp; Export Desk
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
            Contact Apex Holdings Limited
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
            Direct institutional and B2B buyer inquiries routed to our Gulshan head office and
            divisional export directorates.
          </p>
        </div>
      </section>

      <ServiceHubSection
        activeTab={activeTab}
        onTabChange={setActiveTab}
        division={division}
        onDivisionChange={setDivision}
        unit={unit}
        onUnitChange={setUnit}
        prefilledProduct={initialProduct}
        inquirySubmitted={inquirySubmitted}
        onInquirySubmittedChange={setInquirySubmitted}
        settings={settings}
        divisions={divisions}
      />

      {safeMapUrl && (
        <section className="border-b border-slate-200 bg-slate-50 py-12 dark:border-slate-800 dark:bg-slate-900/50">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              Headquarters Location — {settings.officeAddress}
            </h2>
            <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
              <iframe
                title="Apex Holdings Limited Head Office Map"
                src={safeMapUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-80 w-full border-0"
              />
            </div>
          </div>
        </section>
      )}
    </PublicPageShell>
  );
}

export default function ContactPageClient() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50 dark:bg-slate-950" />}>
      <ContactPageContent />
    </Suspense>
  );
}
