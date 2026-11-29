'use client';

import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Play, X } from 'lucide-react';
import {
  FALLBACK_CERTIFICATIONS,
  FALLBACK_PILLARS,
  FALLBACK_VIDEOS,
  type DynamicCertification,
  type DynamicGalleryItem,
} from '@/lib/public-data';

interface SustainabilityPillarItem {
  index: string;
  title: string;
  summary: string;
  highlights: string[];
}

interface SustainabilitySectionProps {
  overview?: string;
  pillars?: SustainabilityPillarItem[];
  certifications?: DynamicCertification[];
  videos?: DynamicGalleryItem[];
  selectedVideo: DynamicGalleryItem | null;
  onSelectVideo: (video: DynamicGalleryItem | null) => void;
}

export default function SustainabilitySection({
  overview = 'Driven by ecological cognizance, wastewater recycling, and ILO-aligned fair wages, sustainability is embedded directly into daily factory operations across every Apex enterprise.',
  pillars = FALLBACK_PILLARS,
  certifications = FALLBACK_CERTIFICATIONS,
  videos = FALLBACK_VIDEOS,
  selectedVideo,
  onSelectVideo,
}: SustainabilitySectionProps) {
  return (
    <section
      id="sustainability"
      className="bg-slate-900 py-16 text-slate-100 sm:py-20 dark:border-b dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        {/* Sustainability Header */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold tracking-wide text-sky-400">
              Sustainability, Compliance &amp; Workforce Welfare
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl [text-wrap:balance]">
              Three-Pronged Responsible Manufacturing Architecture
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-sm leading-relaxed text-slate-300">{overview}</p>
            <div className="mt-3 flex flex-wrap gap-4 text-xs font-semibold">
              <Link
                href="/sustainability"
                className="inline-flex items-center gap-1 text-sky-400 hover:underline"
              >
                <span>Sustainability Report</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link
                href="/csr"
                className="inline-flex items-center gap-1 text-slate-300 hover:text-white hover:underline"
              >
                <span>CSR Initiatives</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>

        {/* 3 Sustainability & CSR Pillars */}
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {pillars.map((pillar) => (
            <div
              key={pillar.index + pillar.title}
              className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-950/60 p-6"
            >
              <div>
                <span className="font-mono text-xs font-medium text-sky-400">{pillar.index}</span>
                <h3 className="mt-2 font-display text-lg font-semibold tracking-tight text-white">
                  {pillar.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-300">{pillar.summary}</p>
              </div>

              <ul className="mt-5 space-y-2 border-t border-slate-800 pt-4 text-xs leading-relaxed text-slate-400">
                {pillar.highlights.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Certifications Proof Row */}
        <div className="mt-12 border-t border-slate-800 pt-10">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
            <h3 className="font-display text-base font-semibold text-white">
              International Compliance &amp; Third-Party Certifications
            </h3>
            <p className="text-xs text-slate-400">
              Audited across environmental safety, social equity, and organic fiber traceability
            </p>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-slate-800 bg-slate-800 sm:grid-cols-4">
            {certifications.map((cert) => (
              <a
                key={cert._id || cert.name}
                href={cert.url || '#sustainability'}
                target={cert.url ? '_blank' : undefined}
                rel={cert.url ? 'noopener noreferrer' : undefined}
                className="group flex flex-col justify-between bg-slate-900 p-4 transition-colors duration-150 hover:bg-slate-800/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-sm font-semibold text-white">
                    {cert.name}
                  </span>
                  <ArrowUpRight
                    className="h-3.5 w-3.5 text-slate-500 transition-colors group-hover:text-sky-400"
                    aria-hidden="true"
                  />
                </div>
                <span className="mt-1 text-xs text-slate-400">{cert.scope}</span>
              </a>
            ))}
          </div>
        </div>

        {/* Corporate Documentary & Facility Films */}
        {videos.length > 0 && (
          <div className="mt-12 border-t border-slate-800 pt-10">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
              <h3 className="font-display text-base font-semibold text-white">
                Corporate Documentaries &amp; Facility Walkthroughs
              </h3>
              <p className="text-xs text-slate-400">
                Click any briefing to stream inside the viewer
              </p>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-3">
              {videos.map((video) => (
                <button
                  key={video._id || video.title}
                  type="button"
                  onClick={() => onSelectVideo(video)}
                  className="group flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-950/60 p-5 text-left transition-colors duration-150 hover:border-sky-600/70 hover:bg-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                      <span>{video.category}</span>
                      {video.duration && (
                        <span className="font-mono tabular-nums">{video.duration}</span>
                      )}
                    </div>
                    <h4 className="mt-2.5 font-display text-base font-semibold text-white group-hover:text-sky-300">
                      {video.title}
                    </h4>
                    <p className="mt-2 text-xs leading-relaxed text-slate-400">
                      {video.description}
                    </p>
                  </div>

                  <div className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-sky-400">
                    <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                    <span>Play Briefing</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Video Player Modal */}
      {selectedVideo && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="video-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm"
          onClick={() => onSelectVideo(null)}
        >
          <div
            className="w-full max-w-3xl overflow-hidden rounded-xl border border-slate-800 bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 border-b border-slate-800 px-5 py-4">
              <div>
                <p className="text-xs text-slate-400">
                  {selectedVideo.category}
                  {selectedVideo.duration ? ` · ${selectedVideo.duration}` : ''}
                </p>
                <h3
                  id="video-modal-title"
                  className="font-display text-base font-semibold text-white"
                >
                  {selectedVideo.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onSelectVideo(null)}
                aria-label="Close video player"
                className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="aspect-video w-full bg-black">
              {selectedVideo.youtubeId ? (
                <iframe
                  src={`https://www.youtube.com/embed/${selectedVideo.youtubeId}?autoplay=1`}
                  title={selectedVideo.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="h-full w-full border-0"
                />
              ) : (
                <video src={selectedVideo.url} controls autoPlay className="h-full w-full" />
              )}
            </div>

            <div className="flex items-center justify-between gap-4 px-5 py-3 text-xs text-slate-400">
              <span>{selectedVideo.description}</span>
              {selectedVideo.youtubeId && (
                <a
                  href={`https://www.youtube.com/watch?v=${selectedVideo.youtubeId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-sky-400 hover:underline whitespace-nowrap shrink-0"
                >
                  <span>Open on YouTube</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
