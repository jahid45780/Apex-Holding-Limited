'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'motion/react';
import { ArrowRight, ArrowUpRight, ChevronDown, ChevronUp, MessageSquare } from 'lucide-react';
import { FALLBACK_DIVISIONS, type DynamicDivision } from '@/lib/public-data';
import { trackEvent } from '@/lib/tracking';

interface DivisionsExplorerProps {
  divisions?: DynamicDivision[];
  onRequestDivisionQuote: (divisionTitle: string, companyName?: string) => void;
}

export default function DivisionsExplorer({
  divisions = FALLBACK_DIVISIONS,
  onRequestDivisionQuote,
}: DivisionsExplorerProps) {
  const [activeSlug, setActiveSlug] = useState<string>('all');
  const [expandedSlug, setExpandedSlug] = useState<string | null>(
    divisions[0]?.slug || 'textile-apparel-division'
  );

  const visibleDivisions =
    activeSlug === 'all' ? divisions : divisions.filter((div) => div.slug === activeSlug);

  const toggleDivisionCompanies = (slug: string) => {
    setExpandedSlug((current) => (current === slug ? null : slug));
  };

  return (
    <section
      id="divisions"
      className="border-b border-slate-200 bg-slate-50 py-16 sm:py-20 dark:border-slate-800 dark:bg-slate-950"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        {/* Section Heading & Interactive Filter Bar */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wide text-sky-700 dark:text-sky-400">
              Business Segments &amp; Operating Subsidiaries
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl [text-wrap:balance]">
              Export &amp; Industrial Divisions Under Unified Management
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
              Select a division to inspect subsidiary capabilities, facility scale, and direct B2B
              partnership channels across our operating companies.
            </p>
          </div>

          {/* Interactive Segmented Filter Control */}
          <div
            role="tablist"
            aria-label="Filter business divisions"
            className="flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 bg-white p-1 self-start lg:self-auto dark:border-slate-800 dark:bg-slate-900"
          >
            <button
              role="tab"
              type="button"
              aria-selected={activeSlug === 'all'}
              onClick={() => setActiveSlug('all')}
              className={`min-h-[38px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${
                activeSlug === 'all'
                  ? 'bg-slate-900 text-white dark:bg-sky-600'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
              }`}
            >
              All Divisions
            </button>
            {divisions.map((div) => {
              const isActive = activeSlug === div.slug;
              return (
                <button
                  key={div.slug}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onClick={() => {
                    setActiveSlug(div.slug);
                    setExpandedSlug(div.slug);
                    trackEvent('division_view', { division_name: div.name, division_slug: div.slug });
                  }}
                  className={`min-h-[38px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${
                    isActive
                      ? 'bg-slate-900 text-white dark:bg-sky-600'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                  }`}
                >
                  {div.shortTitle}
                </button>
              );
            })}
          </div>
        </div>

        {/* Asymmetric Bento Grid of Divisions */}
        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {visibleDivisions.map((division, idx) => {
            const isLead = activeSlug === 'all' && idx === 0;
            const isExpanded = activeSlug !== 'all' || expandedSlug === division.slug;

            return (
              <motion.article
                key={division._id || division.slug}
                layout="position"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                className={`flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 ${
                  activeSlug !== 'all'
                    ? 'lg:col-span-12'
                    : isLead
                    ? 'lg:col-span-7'
                    : idx === 1
                    ? 'lg:col-span-5'
                    : 'lg:col-span-6'
                }`}
              >
                <div className="grid grid-cols-1 md:grid-cols-12">
                  <div
                    className={`relative aspect-[4/3] w-full overflow-hidden bg-slate-200 dark:bg-slate-800 ${
                      activeSlug !== 'all'
                        ? 'md:col-span-5 md:aspect-auto md:min-h-[280px]'
                        : isLead
                        ? 'md:col-span-12 md:aspect-[16/9]'
                        : 'md:col-span-12'
                    }`}
                  >
                    <Image
                      src={division.coverImage || '/images/division-textiles.jpg'}
                      alt={division.name}
                      fill
                      referrerPolicy="no-referrer"
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      className="object-cover"
                    />
                  </div>

                  <div
                    className={`flex flex-col justify-between p-6 sm:p-7 ${
                      activeSlug !== 'all' ? 'md:col-span-7' : 'md:col-span-12'
                    }`}
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-mono font-medium text-sky-700 dark:text-sky-400">
                          {division.indexLabel}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{division.companies?.length || 0} Operating Units</span>
                        {division.markets && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{division.markets}</span>
                          </>
                        )}
                      </div>

                      <h3 className="mt-2 font-display text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                        <Link
                          href={`/divisions/${division.slug}`}
                          onClick={() =>
                            trackEvent('division_view', {
                              division_name: division.name,
                              division_slug: division.slug,
                            })
                          }
                          className="hover:text-sky-700 dark:hover:text-sky-400 transition-colors"
                        >
                          {division.indexLabel} {division.name}
                        </Link>
                      </h3>

                      <p className="mt-1 text-sm font-medium text-slate-700 dark:text-slate-200">
                        {division.tagline}
                      </p>

                      <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        {division.summary}
                      </p>
                    </div>

                    <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
                      <div className="flex flex-wrap items-center gap-4">
                        <button
                          type="button"
                          onClick={() => toggleDivisionCompanies(division.slug)}
                          aria-expanded={isExpanded}
                          className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-semibold text-slate-900 transition-colors hover:text-sky-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 rounded-md px-1 whitespace-nowrap shrink-0 dark:text-slate-100 dark:hover:text-sky-400"
                        >
                          <span>
                            {isExpanded
                              ? 'Hide Units'
                              : `View ${division.companies?.length || 0} Units`}
                          </span>
                          {isExpanded ? (
                            <ChevronUp className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            <ChevronDown className="h-4 w-4" aria-hidden="true" />
                          )}
                        </button>

                        <Link
                          href={`/divisions/${division.slug}`}
                          className="inline-flex min-h-[40px] items-center gap-1 text-xs font-semibold text-sky-700 hover:underline whitespace-nowrap shrink-0 dark:text-sky-400"
                        >
                          <span>Division Details</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      </div>

                      <button
                        type="button"
                        onClick={() => onRequestDivisionQuote(division.name)}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-800 transition-colors hover:border-sky-700 hover:bg-sky-700 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:border-sky-600 dark:hover:bg-sky-600"
                      >
                        <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Request Quote</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Expandable Subsidiary Directory */}
                {isExpanded && division.companies && division.companies.length > 0 && (
                  <div className="border-t border-slate-200 bg-slate-50/70 px-6 py-6 sm:px-7 dark:border-slate-800 dark:bg-slate-950/70">
                    <div className="text-xs font-semibold tracking-wide text-slate-500 dark:text-slate-400">
                      Subsidiaries &amp; Capabilities
                    </div>

                    <div className="mt-4 divide-y divide-slate-200 dark:divide-slate-800">
                      {division.companies.map((company) => (
                        <div key={company._id || company.name} className="py-4 first:pt-0 last:pb-0">
                          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                            <div className="max-w-2xl">
                              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                                <span className="font-medium text-sky-700 dark:text-sky-400">
                                  {company.focus}
                                </span>
                                {company.established && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span>{company.established}</span>
                                  </>
                                )}
                                {company.isPublicListed && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="font-medium text-slate-700 dark:text-slate-200">
                                      Public Listed Company
                                    </span>
                                  </>
                                )}
                              </div>

                              <h4 className="mt-1 font-display text-base font-semibold text-slate-900 dark:text-white">
                                {company.name}
                              </h4>

                              <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                                {company.description}
                              </p>

                              {company.capabilities && company.capabilities.length > 0 && (
                                <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                                  {company.capabilities.map((cap, capIdx) => (
                                    <span key={cap} className="inline-flex items-center gap-3">
                                      {capIdx > 0 && <span aria-hidden="true">·</span>}
                                      <span>{cap}</span>
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>

                            <div className="flex flex-wrap items-center gap-3 shrink-0 pt-1">
                              <button
                                type="button"
                                onClick={() =>
                                  onRequestDivisionQuote(division.name, company.name)
                                }
                                className="inline-flex min-h-[38px] items-center rounded-md bg-white border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-800 transition-colors hover:border-slate-400 hover:text-slate-900 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:border-slate-500 dark:hover:text-white"
                              >
                                Inquire Unit
                              </button>

                              {company.websiteUrl && (
                                <a
                                  href={company.websiteUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex min-h-[38px] items-center gap-1 text-xs font-semibold text-sky-700 hover:text-sky-800 hover:underline whitespace-nowrap shrink-0 dark:text-sky-400 dark:hover:text-sky-300"
                                >
                                  <span>Visit Site</span>
                                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                                </a>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
