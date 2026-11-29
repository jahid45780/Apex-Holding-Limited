'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight, ChevronLeft, ChevronRight, Play } from 'lucide-react';
import {
  FALLBACK_HERO_SLIDES,
  FALLBACK_STATS,
  type DynamicHeroSlide,
} from '@/lib/public-data';
import { trackEvent } from '@/lib/tracking';
import { useTheme } from './ThemeProvider';

const HeroCanvas3D = dynamic(() => import('./hero/HeroCanvas3D'), {
  ssr: false,
});

const DEFAULT_HERO_DESCRIPTION =
  'Coordinating 15+ export-oriented manufacturing and industrial enterprises across Bangladesh since 1980.';

const CINEMATIC_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface HeroSectionProps {
  slides?: DynamicHeroSlide[];
  aboutTitle?: string;
  aboutIntro?: string;
  stats?: { value: string; label: string; context: string }[];
  onWatchFilm: () => void;
}

export default function HeroSection({
  slides = FALLBACK_HERO_SLIDES,
  aboutTitle = 'Central Management for Export-Oriented Industrial Enterprises',
  aboutIntro = 'Apex Holdings Limited (AHL) is a holding company coordinating manufacturing and export-oriented enterprises across Frozen & Convenience Foods, Textiles & Apparels, Chemicals, Renewable Energy, and Agro businesses. Formed in Bangladesh in 1998 following our sponsors’ first export enterprise in 1980, AHL ensures group-wide governance, operational excellence, and international compliance.',
  stats = FALLBACK_STATS,
  onWatchFilm,
}: HeroSectionProps) {
  const { isDark } = useTheme();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const enabledSlides = slides.filter((s) => s.isEnabled !== false);
  const displaySlides = enabledSlides.length > 0 ? enabledSlides : FALLBACK_HERO_SLIDES;

  const initialIdx = Math.max(
    0,
    displaySlides.findIndex((s) => s.isActive)
  );
  const [activeSlide, setActiveSlide] = useState(initialIdx);
  const [isPaused, setIsPaused] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);

  const safeActiveIdx = activeSlide >= displaySlides.length ? 0 : activeSlide;
  const currentSlide = displaySlides[safeActiveIdx];
  const autoplayEnabled = currentSlide?.autoplayEnabled !== false;
  const intervalMs = currentSlide?.autoplayIntervalMs || 7000;

  const resolvedTitle = currentSlide?.title || 'Apex Holdings Limited';
  const resolvedSubtitle =
    currentSlide?.subtitle ||
    'Diversified Management & Export Manufacturing Group · Dhaka, Bangladesh';
  const resolvedDescription =
    currentSlide?.description && currentSlide.description.trim().length > 0
      ? currentSlide.description
      : safeActiveIdx === 0
      ? DEFAULT_HERO_DESCRIPTION
      : '';

  useEffect(() => {
    if (isPaused || !autoplayEnabled || displaySlides.length <= 1 || prefersReducedMotion) {
      return;
    }
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % displaySlides.length);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [isPaused, autoplayEnabled, intervalMs, displaySlides.length, prefersReducedMotion]);

  const handlePrev = () => {
    setActiveSlide((prev) => (prev - 1 + displaySlides.length) % displaySlides.length);
  };

  const handleNext = () => {
    setActiveSlide((prev) => (prev + 1) % displaySlides.length);
  };

  const handleSceneReady = () => {
    setSceneReady(true);
  };

  const handleWebglFallback = () => {
    setWebglFailed(true);
  };

  return (
    <>
      <section
        aria-label="Featured Corporate Showcase"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        className="relative flex min-h-[600px] h-[88vh] sm:h-[92vh] lg:h-[94vh] max-h-[960px] w-full items-center justify-center overflow-hidden bg-[#0b254a] dark:bg-[#030b1a]"
      >
        {/* Static Architectural Fallback Layer (visible prior to WebGL mount or if WebGL is unsupported) */}
        <div
          aria-hidden="true"
          className={`absolute inset-0 z-0 transition-opacity duration-1000 ease-out ${
            sceneReady && !webglFailed ? 'opacity-0 pointer-events-none' : 'opacity-100'
          }`}
        >
          <Image
            src={currentSlide?.backgroundImage || '/images/hero-tower.jpg'}
            alt={resolvedTitle}
            fill
            priority
            referrerPolicy="no-referrer"
            sizes="100vw"
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#071833]/70 via-[#0a2247]/50 to-[#061329]/85 dark:from-slate-950/85 dark:via-slate-950/75 dark:to-slate-950/95" />
        </div>

        {/* Real-Time 3D Architectural Corporate Headquarters & Industrial Campus */}
        {!webglFailed && (
          <motion.div
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: sceneReady ? 1 : 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 1.0, ease: CINEMATIC_EASE }}
            className="absolute inset-0 z-0"
          >
            <HeroCanvas3D
              activeSlide={safeActiveIdx}
              reducedMotion={prefersReducedMotion}
              isDark={isDark}
              onReady={handleSceneReady}
              onFallback={handleWebglFallback}
            />
          </motion.div>
        )}

        {/* Measured Contrast Scrim for WCAG AA Legibility without obscuring 3D architecture */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(ellipse_at_center,rgba(6,19,41,0.48)_0%,rgba(6,19,41,0.26)_52%,rgba(4,12,28,0.65)_100%)] dark:bg-[radial-gradient(ellipse_at_center,rgba(2,6,23,0.58)_0%,rgba(2,6,23,0.34)_52%,rgba(2,6,23,0.78)_100%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-36 bg-gradient-to-t from-[#061329]/85 via-[#061329]/35 to-transparent dark:from-slate-950/95 dark:via-slate-950/45"
        />

        {/* Centered Executive Typography & Staggered Actions */}
        <div className="relative z-20 mx-auto w-full max-w-[1040px] px-4 pt-16 text-center sm:px-6 lg:px-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={safeActiveIdx}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -10 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.55, ease: CINEMATIC_EASE }}
            >
              <motion.p
                initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.7,
                  delay: prefersReducedMotion ? 0 : 0.15,
                  ease: CINEMATIC_EASE,
                }}
                className="mx-auto mb-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-sky-200 sm:text-xs"
              >
                Global Manufacturing &amp; Export Group · Est. 1980
              </motion.p>

              <motion.h1
                initial={prefersReducedMotion ? false : { opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.85,
                  delay: prefersReducedMotion ? 0 : 0.25,
                  ease: CINEMATIC_EASE,
                }}
                className="font-display font-bold tracking-tight text-white drop-shadow-[0_3px_16px_rgba(3,10,24,0.75)] [text-wrap:balance]"
                style={{ fontSize: 'clamp(2.35rem, 4.75vw, 4.25rem)', lineHeight: 1.08 }}
              >
                {resolvedTitle}
              </motion.h1>

              <motion.p
                initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.8,
                  delay: prefersReducedMotion ? 0 : 0.38,
                  ease: CINEMATIC_EASE,
                }}
                className="mx-auto mt-4 max-w-2xl text-sm font-medium text-sky-50/95 drop-shadow-[0_2px_8px_rgba(3,10,24,0.8)] sm:text-base lg:text-lg"
              >
                {resolvedSubtitle}
              </motion.p>

              {resolvedDescription && (
                <motion.p
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: prefersReducedMotion ? 0 : 0.8,
                    delay: prefersReducedMotion ? 0 : 0.5,
                    ease: CINEMATIC_EASE,
                  }}
                  className="mx-auto mt-2.5 max-w-xl text-xs leading-relaxed text-slate-200/95 drop-shadow-[0_1px_6px_rgba(3,10,24,0.75)] sm:text-sm"
                >
                  {resolvedDescription}
                </motion.p>
              )}

              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.8,
                  delay: prefersReducedMotion ? 0 : 0.62,
                  ease: CINEMATIC_EASE,
                }}
                className="mt-8 flex flex-wrap items-center justify-center gap-4"
              >
                <Link
                  href={currentSlide?.ctaHref || '#divisions'}
                  onClick={() =>
                    trackEvent('cta_click', {
                      cta_label: currentSlide?.ctaLabel || 'Explore Our Businesses',
                      destination: currentSlide?.ctaHref || '#divisions',
                    })
                  }
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-sky-600 px-6 py-3 text-sm font-semibold text-white shadow-md shadow-slate-950/30 transition-colors duration-150 hover:bg-sky-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900 whitespace-nowrap shrink-0"
                >
                  <span>{currentSlide?.ctaLabel || 'Explore Our Businesses'}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>

                <button
                  type="button"
                  onClick={() => {
                    trackEvent('cta_click', { cta_label: 'Corporate Film' });
                    onWatchFilm();
                  }}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-lg border border-white/45 bg-slate-950/65 px-5 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-slate-900/85 hover:border-white/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white whitespace-nowrap shrink-0"
                >
                  <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                  <span>Corporate Film</span>
                </button>
              </motion.div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Side Camera Perspective Arrows */}
        {displaySlides.length > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous showcase perspective"
              className="absolute left-4 sm:left-6 top-1/2 z-20 -translate-y-1/2 hidden sm:inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-white/30 bg-slate-950/60 text-white transition-colors hover:bg-slate-900/85 hover:border-white/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={handleNext}
              aria-label="Next showcase perspective"
              className="absolute right-4 sm:right-6 top-1/2 z-20 -translate-y-1/2 hidden sm:inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-white/30 bg-slate-950/60 text-white transition-colors hover:bg-slate-900/85 hover:border-white/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}

        {/* Bottom Architectural Camera & Showcase Indicators */}
        <div
          role="tablist"
          aria-label="Hero architectural view navigation"
          className="absolute bottom-5 inset-x-0 z-20 mx-auto flex max-w-[1200px] items-center justify-between px-4 sm:bottom-7 sm:px-6 lg:px-8"
        >
          <span className="hidden sm:inline-block font-mono text-[11px] tracking-wider text-slate-300/90 tabular-nums">
            {String(safeActiveIdx + 1).padStart(2, '0')} /{' '}
            {String(displaySlides.length).padStart(2, '0')}
          </span>

          <div className="mx-auto sm:mx-0 flex items-center gap-2">
            {displaySlides.map((slide, idx) => {
              const isActive = idx === safeActiveIdx;
              return (
                <button
                  key={slide._id || slide.title || idx}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`Show perspective ${idx + 1}: ${slide.title}`}
                  onClick={() => setActiveSlide(idx)}
                  className="group flex min-h-[36px] items-center px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-sm"
                >
                  <span
                    className={`block h-1 rounded-full transition-all duration-300 ${
                      isActive
                        ? 'w-9 bg-white'
                        : 'w-4 bg-white/40 group-hover:w-6 group-hover:bg-white/70'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* About Us & Key Strengths Strip */}
      <section
        id="about"
        className="border-b border-slate-200 bg-white py-14 sm:py-16 dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold tracking-wide text-sky-700 dark:text-sky-400">
                Who We Are · Established 1998
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl [text-wrap:balance]">
                {aboutTitle}
              </h2>
            </div>

            <div className="lg:col-span-7">
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
                {aboutIntro}
              </p>
              <div className="mt-4">
                <Link
                  href="/about"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 hover:underline dark:text-sky-400"
                >
                  <span>Read Corporate History, Mission &amp; Leadership</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>

          {/* Full-Width 4-Column Key Strengths Row */}
          <div className="mt-10 grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-slate-200 bg-slate-200 sm:grid-cols-2 lg:grid-cols-4 dark:border-slate-800 dark:bg-slate-800">
            {stats.map((item) => (
              <div key={item.label} className="bg-slate-50 px-6 py-5 dark:bg-slate-950">
                <div className="font-mono text-3xl font-medium tracking-tight text-slate-900 dark:text-white tabular-nums">
                  {item.value}
                </div>
                <div className="mt-1.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {item.label}
                </div>
                <div className="mt-0.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  {item.context}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
