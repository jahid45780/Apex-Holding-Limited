'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { apiFetch } from '@/lib/api-client';
import {
  FALLBACK_CERTIFICATIONS,
  FALLBACK_DIVISIONS,
  FALLBACK_HERO_SLIDES,
  FALLBACK_PILLARS,
  FALLBACK_SETTINGS,
  FALLBACK_STATS,
  FALLBACK_VIDEOS,
  type DynamicCertification,
  type DynamicDivision,
  type DynamicGalleryItem,
  type DynamicHeroSlide,
  type DynamicProduct,
  type DynamicWebsiteSettings,
} from '@/lib/public-data';
import Navbar from './Navbar';
import HeroSection from './HeroSection';
import DivisionsExplorer from './DivisionsExplorer';
import SustainabilitySection from './SustainabilitySection';
import ServiceHubSection, { type HubTab } from './ServiceHubSection';
import Footer from './Footer';

interface AboutApiPayload {
  heroSubtitle?: string;
  introduction?: string;
  statistics?: { value: string; label: string; context: string }[];
}

interface SustainabilityApiPayload {
  sustainability?: {
    overview?: string;
    initiatives?: { index: string; title: string; summary: string; highlights: string[] }[];
  } | null;
  certifications?: DynamicCertification[];
}

export default function ApexSiteClient() {
  const [slides, setSlides] = useState<DynamicHeroSlide[]>(FALLBACK_HERO_SLIDES);
  const [divisions, setDivisions] = useState<DynamicDivision[]>(FALLBACK_DIVISIONS);
  const [settings, setSettings] = useState<DynamicWebsiteSettings>(FALLBACK_SETTINGS);
  const [aboutData, setAboutData] = useState<AboutApiPayload | null>(null);
  const [sustainabilityData, setSustainabilityData] =
    useState<SustainabilityApiPayload | null>(null);
  const [videos, setVideos] = useState<DynamicGalleryItem[]>(FALLBACK_VIDEOS);
  const [featuredProducts, setFeaturedProducts] = useState<DynamicProduct[]>([]);

  const [selectedVideo, setSelectedVideo] = useState<DynamicGalleryItem | null>(null);
  const [hubTab, setHubTab] = useState<HubTab>('partnership');
  const [division, setDivision] = useState(FALLBACK_DIVISIONS[0].name);
  const [unit, setUnit] = useState('');
  const [inquirySubmitted, setInquirySubmitted] = useState(false);

  useEffect(() => {
    let active = true;

    Promise.allSettled([
      apiFetch<DynamicHeroSlide[]>('/hero'),
      apiFetch<DynamicDivision[]>('/divisions'),
      apiFetch<DynamicWebsiteSettings | null>('/settings'),
      apiFetch<AboutApiPayload | null>('/about'),
      apiFetch<SustainabilityApiPayload>('/sustainability'),
      apiFetch<DynamicGalleryItem[]>('/gallery?mediaType=video'),
      apiFetch<DynamicProduct[]>('/products?featured=true&limit=3'),
    ]).then(([heroRes, divRes, setRes, aboutRes, sustRes, galRes, prodRes]) => {
      if (!active) return;

      if (heroRes.status === 'fulfilled' && heroRes.value.data?.length) {
        setSlides(heroRes.value.data);
      }
      if (divRes.status === 'fulfilled' && divRes.value.data?.length) {
        setDivisions(divRes.value.data);
        setDivision(divRes.value.data[0].name);
      }
      if (setRes.status === 'fulfilled' && setRes.value.data) {
        setSettings(setRes.value.data);
      }
      if (aboutRes.status === 'fulfilled' && aboutRes.value.data) {
        setAboutData(aboutRes.value.data);
      }
      if (sustRes.status === 'fulfilled' && sustRes.value.data) {
        setSustainabilityData(sustRes.value.data);
      }
      if (galRes.status === 'fulfilled' && galRes.value.data?.length) {
        setVideos(galRes.value.data);
      }
      if (prodRes.status === 'fulfilled' && prodRes.value.data?.length) {
        setFeaturedProducts(prodRes.value.data);
      }
    });

    return () => {
      active = false;
    };
  }, []);

  const scrollToContact = () => {
    const el = document.getElementById('contact');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleRequestDivisionQuote = (divisionTitle: string, companyName?: string) => {
    setDivision(divisionTitle);
    setUnit(companyName ?? '');
    setInquirySubmitted(false);
    setHubTab('partnership');
    scrollToContact();
  };

  const handleWatchCorporateFilm = () => {
    setSelectedVideo(videos[1] || videos[0] || FALLBACK_VIDEOS[0]);
  };

  return (
    <div id="top" className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Navbar
        logoUrl={settings.logoUrl}
        siteName={settings.siteName}
        navLinks={settings.navbarLinks}
        onSelectCareer={() => setHubTab('careers')}
        onSelectContact={() => setHubTab('partnership')}
      />

      <main className="flex-1">
        <HeroSection
          slides={slides}
          aboutTitle={aboutData?.heroSubtitle}
          aboutIntro={aboutData?.introduction}
          stats={aboutData?.statistics?.length ? aboutData.statistics : FALLBACK_STATS}
          onWatchFilm={handleWatchCorporateFilm}
        />

        <DivisionsExplorer
          divisions={divisions}
          onRequestDivisionQuote={handleRequestDivisionQuote}
        />

        {/* Dynamic Featured Products Strip (shown when MongoDB products exist) */}
        {featuredProducts.length > 0 && (
          <section className="border-b border-slate-200 bg-white py-14 sm:py-16 dark:border-slate-800 dark:bg-slate-900">
            <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-xs font-semibold tracking-wide text-sky-700 dark:text-sky-400">
                    Export Product Portfolio
                  </p>
                  <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                    Featured Manufacturing Lines
                  </h2>
                </div>
                <Link
                  href="/products"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 hover:underline whitespace-nowrap dark:text-sky-400"
                >
                  <span>Browse Full Product Catalog</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>

              <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
                {featuredProducts.map((product) => (
                  <Link
                    key={product._id}
                    href={`/products/${product.slug}`}
                    className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-slate-50 transition-colors hover:border-sky-600/60 hover:bg-white dark:border-slate-800 dark:bg-slate-950 dark:hover:border-sky-500/60 dark:hover:bg-slate-900"
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-200 dark:bg-slate-800">
                      <Image
                        src={product.thumbnail || '/images/division-textiles.jpg'}
                        alt={product.name}
                        fill
                        referrerPolicy="no-referrer"
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="flex flex-1 flex-col justify-between p-5">
                      <div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {product.divisionId?.shortTitle || 'Export Division'}
                          {product.categoryId?.name ? ` · ${product.categoryId.name}` : ''}
                        </p>
                        <h3 className="mt-1.5 font-display text-base font-semibold text-slate-900 group-hover:text-sky-700 dark:text-white dark:group-hover:text-sky-400">
                          {product.name}
                        </h3>
                        <p className="mt-2 text-xs leading-relaxed text-slate-600 line-clamp-2 dark:text-slate-300">
                          {product.shortDescription}
                        </p>
                      </div>
                      <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-sky-700 dark:text-sky-400">
                        <span>View Technical Specs</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        <SustainabilitySection
          overview={sustainabilityData?.sustainability?.overview}
          pillars={
            sustainabilityData?.sustainability?.initiatives?.length
              ? sustainabilityData.sustainability.initiatives
              : FALLBACK_PILLARS
          }
          certifications={
            sustainabilityData?.certifications?.length
              ? sustainabilityData.certifications
              : FALLBACK_CERTIFICATIONS
          }
          videos={videos}
          selectedVideo={selectedVideo}
          onSelectVideo={setSelectedVideo}
        />

        <ServiceHubSection
          activeTab={hubTab}
          onTabChange={setHubTab}
          division={division}
          onDivisionChange={setDivision}
          unit={unit}
          onUnitChange={setUnit}
          inquirySubmitted={inquirySubmitted}
          onInquirySubmittedChange={setInquirySubmitted}
          settings={settings}
          divisions={divisions}
        />
      </main>

      <Footer settings={settings} divisions={divisions} />
    </div>
  );
}
