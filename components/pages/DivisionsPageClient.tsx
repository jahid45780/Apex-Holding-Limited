'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Building2, Check, Layers } from 'lucide-react';
import PublicPageShell from '@/components/PublicPageShell';
import { apiFetch } from '@/lib/api-client';
import { FALLBACK_DIVISIONS, type DynamicDivision } from '@/lib/public-data';

interface DynamicService {
  _id: string;
  title: string;
  summary: string;
  description: string;
  deliverables: string[];
  divisionId?: { _id: string; name: string; slug: string } | null;
}

export default function DivisionsPageClient() {
  const [divisions, setDivisions] = useState<DynamicDivision[]>(FALLBACK_DIVISIONS);
  const [services, setServices] = useState<DynamicService[]>([]);

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      apiFetch<DynamicDivision[]>('/divisions'),
      apiFetch<DynamicService[]>('/services'),
    ]).then(([divRes, srvRes]) => {
      if (!active) return;
      if (divRes.status === 'fulfilled' && divRes.value.data?.length) {
        setDivisions(divRes.value.data);
      }
      if (srvRes.status === 'fulfilled' && srvRes.value.data?.length) {
        setServices(srvRes.value.data);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <PublicPageShell>
      {/* Header */}
      <section className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 py-14 sm:py-18">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-400">
            Operating Portfolio
          </p>
          <h1 className="mt-2 max-w-3xl font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl [text-wrap:balance]">
            Diversified Business Divisions &amp; Export Subsidiaries
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-400 sm:text-base">
            Apex Holdings Limited coordinates specialized manufacturing units across textiles, frozen
            foods, agriscience, specialty chemicals, and commercial renewable energy.
          </p>
        </div>
      </section>

      {/* Division Cards */}
      <section className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 py-14 sm:py-16">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 space-y-8">
          {divisions.map((div) => (
            <article
              key={div._id || div.slug}
              className="grid grid-cols-1 overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 lg:grid-cols-12"
            >
              <div className="relative min-h-[260px] lg:col-span-5 bg-slate-200 dark:bg-slate-800">
                <Image
                  src={div.coverImage || '/images/division-textiles.jpg'}
                  alt={div.name}
                  fill
                  referrerPolicy="no-referrer"
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover"
                />
              </div>

              <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-mono font-semibold text-sky-700 dark:text-sky-400">
                      {div.indexLabel} {div.shortTitle}
                    </span>
                    <span>{div.markets}</span>
                  </div>

                  <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                    {div.name}
                  </h2>
                  <p className="mt-1 text-sm font-medium text-slate-700 dark:text-slate-300">{div.tagline}</p>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{div.summary}</p>

                  {div.companies?.length > 0 && (
                    <div className="mt-5 border-t border-slate-200 dark:border-slate-800 pt-4">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200">
                        <Building2 className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
                        <span>Operating Concerns ({div.companies.length})</span>
                      </div>
                      <ul className="mt-2.5 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                        {div.companies.map((c) => (
                          <li key={c._id || c.name} className="text-xs text-slate-600 dark:text-slate-400">
                            · {c.name}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-3 pt-2">
                  <Link
                    href={`/divisions/${div.slug}`}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-slate-900 dark:bg-sky-600 px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-sky-700 dark:hover:bg-sky-500 whitespace-nowrap shrink-0"
                  >
                    <span>Explore Division &amp; Subsidiaries</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  <Link
                    href={`/contact?division=${encodeURIComponent(div.name)}`}
                    className="inline-flex min-h-[42px] items-center rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
                  >
                    Inquire About Division
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Industrial B2B Services */}
      {services.length > 0 && (
        <section className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 py-14 sm:py-16">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-400">
              <Layers className="h-4 w-4" aria-hidden="true" />
              <span>Industrial Capabilities</span>
            </div>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              B2B Manufacturing &amp; Turnkey Services
            </h2>

            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
              {services.map((srv) => (
                <div
                  key={srv._id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-6 flex flex-col justify-between"
                >
                  <div>
                    <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
                      {srv.divisionId?.name || 'Group Service'}
                    </p>
                    <h3 className="mt-1.5 font-display text-base font-semibold text-slate-900 dark:text-white">
                      {srv.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">{srv.summary}</p>
                    {srv.deliverables?.length > 0 && (
                      <ul className="mt-4 space-y-1.5 border-t border-slate-200 dark:border-slate-800 pt-3">
                        {srv.deliverables.map((del) => (
                          <li key={del} className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300">
                            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-700 dark:text-sky-400" />
                            <span>{del}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </PublicPageShell>
  );
}
