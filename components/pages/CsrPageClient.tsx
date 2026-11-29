'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, FileDown, HeartHandshake } from 'lucide-react';
import PublicPageShell from '@/components/PublicPageShell';
import { apiFetch } from '@/lib/api-client';

interface CSRData {
  introduction: string;
  activities: {
    title: string;
    category: string;
    impactMetric: string;
    description: string;
    imageUrl?: string;
  }[];
  socialInitiatives: { title: string; partner: string; description: string }[];
  gallery: { url: string; caption?: string }[];
  reports: { title: string; url: string }[];
}

const FALLBACK_CSR: CSRData = {
  introduction:
    'We have mainstreamed corporate social responsibility into our daily operations and choose to holistically develop our employees and surrounding communities.',
  activities: [
    {
      title: 'ILO Fair Wage Method',
      category: 'Compensation Equity',
      impactMetric: '22,000+ Covered Staff',
      description:
        'Jointly developed with the International Labor Organization (ILO) to address wage disparity across the global garment manufacturing sector.',
    },
    {
      title: 'Certified On-Premises Daycare & Medical Support',
      category: 'Workforce Care',
      impactMetric: 'On-Site Childcare & Clinic',
      description:
        'Free safe drinking water, on-premises medical facilities, transport services for staff and families, and certified childcare caregivers for working mothers.',
    },
    {
      title: 'Annual Reforestation & Wellbeing Workshops',
      category: 'Community & Health',
      impactMetric: '1,000+ Trees / Year',
      description:
        'Planting over 1,000 trees annually alongside regular training sessions on financial literacy and family nutrition.',
    },
  ],
  socialInitiatives: [
    {
      title: 'International Labor Organization Wage Collaboration',
      partner: 'ILO',
      description:
        'Structured wage architecture ensuring transparent progression and living-wage alignment.',
    },
  ],
  gallery: [{ url: '/images/division-agro.jpg', caption: 'Community agronomy & tree planting' }],
  reports: [],
};

export default function CsrPageClient() {
  const [csr, setCsr] = useState<CSRData>(FALLBACK_CSR);

  useEffect(() => {
    let active = true;
    apiFetch<CSRData | null>('/csr')
      .then((res) => {
        if (!active || !res.data) return;
        setCsr(res.data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return (
    <PublicPageShell>
      {/* Header */}
      <section className="border-b border-slate-200 bg-white py-16 dark:border-slate-800 dark:bg-slate-950">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-400">
            <HeartHandshake className="h-4 w-4" />
            <span>Corporate Social Responsibility</span>
          </div>
          <h1 className="mt-2 max-w-3xl font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-5xl">
            Workforce Welfare &amp; Community Partnerships
          </h1>
          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
            {csr.introduction}
          </p>
        </div>
      </section>

      {/* CSR Programs */}
      <section className="border-b border-slate-200 bg-slate-50 py-16 dark:border-slate-800 dark:bg-slate-900/50">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            Active Welfare &amp; Community Programs
          </h2>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {csr.activities.map((act, idx) => (
              <article
                key={act.title + idx}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-sky-700 dark:text-sky-400">{act.category}</span>
                    {act.impactMetric && (
                      <span className="font-mono text-slate-500 dark:text-slate-400">{act.impactMetric}</span>
                    )}
                  </div>
                  <h3 className="mt-2.5 font-display text-lg font-semibold text-slate-900 dark:text-white">
                    {act.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {act.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Institutional Partnerships & Gallery */}
      <section className="border-b border-slate-200 bg-white py-16 dark:border-slate-800 dark:bg-slate-950">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 space-y-12">
          {csr.socialInitiatives?.length > 0 && (
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                Institutional Social Collaborations
              </h2>
              <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
                {csr.socialInitiatives.map((soc, idx) => (
                  <div
                    key={soc.title + idx}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-6 dark:border-slate-800 dark:bg-slate-900"
                  >
                    {soc.partner && (
                      <p className="font-mono text-xs font-semibold text-sky-700 dark:text-sky-400">
                        Partner: {soc.partner}
                      </p>
                    )}
                    <h3 className="mt-1.5 font-display text-base font-semibold text-slate-900 dark:text-white">
                      {soc.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {soc.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {csr.gallery?.length > 0 && (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {csr.gallery.map((img, idx) => (
                <figure
                  key={img.url + idx}
                  className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="relative aspect-[16/9] w-full bg-slate-200 dark:bg-slate-800">
                    <Image
                      src={img.url}
                      alt={img.caption || 'Apex CSR Program'}
                      fill
                      referrerPolicy="no-referrer"
                      className="object-cover"
                    />
                  </div>
                  {img.caption && (
                    <figcaption className="p-4 text-xs font-medium text-slate-700 dark:text-slate-300">
                      {img.caption}
                    </figcaption>
                  )}
                </figure>
              ))}
            </div>
          )}

          {csr.reports?.length > 0 && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {csr.reports.map((rep) => (
                <a
                  key={rep.url + rep.title}
                  href={rep.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-4 transition-colors hover:border-sky-600/60 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-sky-500/60"
                >
                  <span className="text-sm font-semibold text-slate-900 dark:text-white">{rep.title}</span>
                  <FileDown className="h-4 w-4 text-sky-700 dark:text-sky-400" />
                </a>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-900 p-7 text-white dark:border-slate-800 dark:bg-slate-900">
            <div>
              <h3 className="font-display text-lg font-bold">
                Join Our 22,000+ Workforce Across Bangladesh
              </h3>
              <p className="mt-1 text-xs text-slate-300">
                View open corporate, engineering, merchandising, and QA positions.
              </p>
            </div>
            <Link
              href="/careers"
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-sky-600 px-5 py-2 text-xs font-semibold text-white hover:bg-sky-500"
            >
              <span>Explore Open Careers</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>
    </PublicPageShell>
  );
}
