'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Check, FileDown, ShieldCheck } from 'lucide-react';
import PublicPageShell from '@/components/PublicPageShell';
import { apiFetch } from '@/lib/api-client';
import {
  FALLBACK_CERTIFICATIONS,
  FALLBACK_PILLARS,
  type DynamicCertification,
} from '@/lib/public-data';

interface SustainabilityPayload {
  sustainability?: {
    overview: string;
    greenManufacturing: string;
    initiatives: { index: string; title: string; summary: string; highlights: string[] }[];
    images: { url: string; caption?: string }[];
    reports: { title: string; year?: string; url: string }[];
  } | null;
  certifications?: DynamicCertification[];
}

export default function SustainabilityPageClient() {
  const [data, setData] = useState<SustainabilityPayload>({
    sustainability: {
      overview:
        'Apex is a pioneer in sustainable manufacturing. Its sustainability efforts are driven by digitization, ecological cognizance, productivity, innovation, and adaptability.',
      greenManufacturing:
        'Our three-pronged mechanism addresses environmental friendliness, recyclable fiber innovation, and mainstreaming CSR into daily factory operations.',
      initiatives: FALLBACK_PILLARS,
      images: [
        { url: '/images/division-chemicals.jpg', caption: 'Biological ETP & Solar Operations' },
        { url: '/images/division-textiles.jpg', caption: 'Energy-efficient Servo Knitting Floor' },
      ],
      reports: [],
    },
    certifications: FALLBACK_CERTIFICATIONS,
  });

  useEffect(() => {
    let active = true;
    apiFetch<SustainabilityPayload>('/sustainability')
      .then((res) => {
        if (!active || !res.data) return;
        setData((prev) => ({
          sustainability: res.data.sustainability || prev.sustainability,
          certifications: res.data.certifications?.length
            ? res.data.certifications
            : prev.certifications,
        }));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const sust = data.sustainability;
  const certs = data.certifications || FALLBACK_CERTIFICATIONS;

  return (
    <PublicPageShell>
      {/* Hero */}
      <section className="border-b border-slate-200 bg-white py-16 dark:border-slate-800 dark:bg-slate-950">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-400">
            <ShieldCheck className="h-4 w-4" />
            <span>ESG &amp; Green Manufacturing</span>
          </div>
          <h1 className="mt-2 max-w-3xl font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-5xl">
            Environmental Stewardship &amp; Circular Industrial Standards
          </h1>
          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
            {sust?.overview}
          </p>
          {sust?.greenManufacturing && (
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {sust.greenManufacturing}
            </p>
          )}
        </div>
      </section>

      {/* Initiatives */}
      <section className="border-b border-slate-200 bg-slate-50 py-16 dark:border-slate-800 dark:bg-slate-900/50">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            Core Sustainability Initiatives
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {(sust?.initiatives?.length ? sust.initiatives : FALLBACK_PILLARS).map((pillar) => (
              <div
                key={pillar.title}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
              >
                <div>
                  <span className="font-mono text-xs font-semibold text-sky-700 dark:text-sky-400">
                    {pillar.index}
                  </span>
                  <h3 className="mt-2 font-display text-lg font-semibold text-slate-900 dark:text-white">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{pillar.summary}</p>
                </div>
                <ul className="mt-5 space-y-2 border-t border-slate-200 pt-4 dark:border-slate-800">
                  {pillar.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-700 dark:text-sky-400" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Facility Images, Reports & Certifications */}
      <section className="border-b border-slate-200 bg-white py-16 dark:border-slate-800 dark:bg-slate-950">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 space-y-14">
          {sust?.images && sust.images.length > 0 && (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {sust.images.map((img, idx) => (
                <figure
                  key={img.url + idx}
                  className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="relative aspect-[16/9] w-full bg-slate-200 dark:bg-slate-800">
                    <Image
                      src={img.url}
                      alt={img.caption || 'Apex Green Facility'}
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

          {sust?.reports && sust.reports.length > 0 && (
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                Published ESG &amp; Compliance Reports
              </h2>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {sust.reports.map((rep) => (
                  <a
                    key={rep.url + rep.title}
                    href={rep.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-4 transition-colors hover:border-sky-600/60 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-sky-500/60"
                  >
                    <div>
                      <div className="text-sm font-semibold text-slate-900 dark:text-white">{rep.title}</div>
                      {rep.year && <div className="text-xs text-slate-500 dark:text-slate-400">Year: {rep.year}</div>}
                    </div>
                    <FileDown className="h-4 w-4 text-sky-700 dark:text-sky-400" />
                  </a>
                ))}
              </div>
            </div>
          )}

          <div>
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              Third-Party Audits &amp; Certifications
            </h2>
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {certs.map((cert) => (
                <a
                  key={cert._id || cert.name}
                  href={cert.url || '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg border border-slate-200 bg-slate-50 p-4 transition-colors hover:border-sky-600/60 hover:bg-white dark:border-slate-800 dark:bg-slate-900 dark:hover:border-sky-500/60 dark:hover:bg-slate-800"
                >
                  <div className="font-display text-sm font-bold text-slate-900 dark:text-white">{cert.name}</div>
                  <div className="mt-1 text-xs text-slate-600 dark:text-slate-400">{cert.scope}</div>
                </a>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 p-6 dark:border-slate-800 dark:bg-slate-900">
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Corporate Social Responsibility &amp; Workforce Welfare
              </h3>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                Read about our ILO Fair Wage partnership, daycare centers, and annual reforestation.
              </p>
            </div>
            <Link
              href="/csr"
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-slate-900 px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-sky-700 dark:bg-sky-600 dark:hover:bg-sky-500"
            >
              <span>View CSR Initiatives</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>
    </PublicPageShell>
  );
}
