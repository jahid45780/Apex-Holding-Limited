'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Factory, Globe2, Package } from 'lucide-react';
import PublicPageShell from '@/components/PublicPageShell';
import { apiFetch } from '@/lib/api-client';
import {
  FALLBACK_DIVISIONS,
  type DynamicDivision,
  type DynamicProduct,
} from '@/lib/public-data';
import { trackEvent } from '@/lib/tracking';

interface DivisionService {
  _id: string;
  title: string;
  summary: string;
  deliverables: string[];
}

interface DivisionDetail extends DynamicDivision {
  products?: DynamicProduct[];
  services?: DivisionService[];
  gallery?: { url: string; caption?: string }[];
}

export default function DivisionDetailPageClient() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug || '';

  const fallbackMatch = FALLBACK_DIVISIONS.find((d) => d.slug === slug) || null;
  const [division, setDivision] = useState<DivisionDetail | null>(fallbackMatch);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    let active = true;
    apiFetch<DivisionDetail>(`/divisions/${encodeURIComponent(slug)}`)
      .then((res) => {
        if (!active) return;
        if (res.data) {
          setDivision(res.data);
          trackEvent('division_view', {
            division_name: res.data.name,
            division_slug: slug,
          });
        }
      })
      .catch(() => {
        // Keep fallback match if available
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  return (
    <PublicPageShell>
      {!division && !loading ? (
        <div className="mx-auto max-w-[1200px] px-4 py-24 text-center sm:px-6 lg:px-8">
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Division Not Found</h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            The requested business division does not exist or is currently unpublished.
          </p>
          <Link
            href="/divisions"
            className="mt-6 inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-slate-900 dark:bg-sky-600 px-5 py-2 text-xs font-semibold text-white hover:bg-sky-700 dark:hover:bg-sky-500"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Our Businesses</span>
          </Link>
        </div>
      ) : (
        division && (
          <>
            {/* Hero Cover */}
            <section className="relative overflow-hidden border-b border-slate-200 dark:border-slate-800 bg-slate-900 dark:bg-slate-950 py-16 sm:py-24">
              <Image
                src={division.coverImage || '/images/division-textiles.jpg'}
                alt={division.name}
                fill
                priority
                referrerPolicy="no-referrer"
                className="object-cover opacity-35"
              />
              <div className="relative mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 text-white">
                <Link
                  href="/divisions"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-300 hover:text-white"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>All Business Divisions</span>
                </Link>
                <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-slate-300">
                  <span className="font-mono font-semibold text-sky-300">
                    {division.indexLabel} {division.shortTitle}
                  </span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1">
                    <Globe2 className="h-3.5 w-3.5" />
                    {division.markets}
                  </span>
                </div>
                <h1 className="mt-2 max-w-3xl font-display text-3xl font-bold tracking-tight sm:text-5xl">
                  {division.name}
                </h1>
                <p className="mt-3 max-w-2xl text-base text-slate-200">{division.tagline}</p>

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <Link
                    href={`/contact?division=${encodeURIComponent(division.name)}`}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-500 whitespace-nowrap shrink-0"
                  >
                    <span>Inquire About This Division</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href={`/products?divisionId=${encodeURIComponent(division._id || '')}`}
                    className="inline-flex min-h-[44px] items-center rounded-lg border border-white/30 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/20 whitespace-nowrap shrink-0"
                  >
                    View Division Products
                  </Link>
                </div>
              </div>
            </section>

            {/* Overview */}
            <section className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 py-14">
              <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                  Division Mandate &amp; Operational Scope
                </h2>
                <p className="mt-3 max-w-4xl text-sm leading-relaxed text-slate-700 dark:text-slate-300 sm:text-base">
                  {division.summary}
                </p>
                {division.description && (
                  <p className="mt-3 max-w-4xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {division.description}
                  </p>
                )}
              </div>
            </section>

            {/* Subsidiaries */}
            <section className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 py-14 sm:py-16">
              <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-400">
                      Operating Concerns
                    </p>
                    <h2 className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white">
                      Subsidiaries Under {division.shortTitle}
                    </h2>
                  </div>
                  <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    {division.companies?.length || 0} Units
                  </span>
                </div>

                <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
                  {(division.companies || []).map((company) => (
                    <div
                      key={company._id || company.name}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-6 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                              {company.name}
                            </h3>
                            <p className="mt-0.5 text-xs font-medium text-sky-700 dark:text-sky-400">
                              {company.focus}
                              {company.established ? ` · ${company.established}` : ''}
                            </p>
                          </div>
                          {company.isPublicListed && (
                            <span className="border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2 py-0.5 text-xs font-medium text-slate-700 dark:text-slate-300">
                              Public Listed
                            </span>
                          )}
                        </div>

                        <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                          {company.description}
                        </p>

                        {(company.factoryInfo || company.productionCapacity) && (
                          <div className="mt-4 space-y-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-3.5 text-xs">
                            {company.factoryInfo && (
                              <div className="flex items-start gap-2 text-slate-700 dark:text-slate-300">
                                <Factory className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500 dark:text-slate-400" />
                                <span>
                                  <strong className="font-semibold">Facility:</strong>{' '}
                                  {company.factoryInfo}
                                </span>
                              </div>
                            )}
                            {company.productionCapacity && (
                              <div className="text-slate-700 dark:text-slate-300 pl-5">
                                <strong className="font-semibold">Capacity:</strong>{' '}
                                {company.productionCapacity}
                              </div>
                            )}
                          </div>
                        )}

                        {company.capabilities?.length > 0 && (
                          <ul className="mt-4 space-y-1.5 border-t border-slate-200 dark:border-slate-800 pt-3">
                            {company.capabilities.map((cap) => (
                              <li key={cap} className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-400">
                                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-700 dark:text-sky-400" />
                                <span>{cap}</span>
                              </li>
                            ))}
                          </ul>
                        )}

                        {company.certifications && company.certifications.length > 0 && (
                          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                            Certifications: {company.certifications.join(' · ')}
                          </p>
                        )}
                      </div>

                      <div className="mt-5 flex flex-wrap items-center gap-4 border-t border-slate-200 dark:border-slate-800 pt-4 text-xs font-semibold">
                        <Link
                          href={`/contact?division=${encodeURIComponent(division.name)}&product=${encodeURIComponent(company.name)}`}
                          className="text-sky-700 dark:text-sky-400 hover:underline"
                        >
                          Request Unit Partnership →
                        </Link>
                        {company.websiteUrl && (
                          <a
                            href={company.websiteUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                          >
                            <span>Official Site</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Division Products & Services */}
            {((division.products && division.products.length > 0) ||
              (division.services && division.services.length > 0)) && (
              <section className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 py-14 sm:py-16">
                <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 space-y-12">
                  {division.products && division.products.length > 0 && (
                    <div>
                      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-400">
                        <Package className="h-4 w-4" />
                        <span>Export Catalog</span>
                      </div>
                      <h2 className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white">
                        Products &amp; Specifications
                      </h2>
                      <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
                        {division.products.map((prod) => (
                          <Link
                            key={prod._id}
                            href={`/products/${prod.slug}`}
                            className="group overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 transition-colors hover:border-sky-600/60 dark:hover:border-sky-500/60 hover:bg-white dark:hover:bg-slate-800"
                          >
                            <div className="relative aspect-[4/3] w-full bg-slate-200 dark:bg-slate-800">
                              <Image
                                src={prod.thumbnail || division.coverImage}
                                alt={prod.name}
                                fill
                                referrerPolicy="no-referrer"
                                className="object-cover"
                              />
                            </div>
                            <div className="p-5">
                              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white group-hover:text-sky-700 dark:group-hover:text-sky-400">
                                {prod.name}
                              </h3>
                              <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                                {prod.shortDescription}
                              </p>
                              <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-sky-700 dark:text-sky-400">
                                <span>Inspect Specs</span>
                                <ArrowRight className="h-3.5 w-3.5" />
                              </span>
                            </div>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  {division.services && division.services.length > 0 && (
                    <div>
                      <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                        Division Services
                      </h2>
                      <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
                        {division.services.map((srv) => (
                          <div
                            key={srv._id}
                            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-6"
                          >
                            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                              {srv.title}
                            </h3>
                            <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                              {srv.summary}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </section>
            )}
          </>
        )
      )}
    </PublicPageShell>
  );
}
