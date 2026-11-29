'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Award, Building2, CheckCircle2, Quote, Users } from 'lucide-react';
import PublicPageShell from '@/components/PublicPageShell';
import { apiFetch } from '@/lib/api-client';
import {
  FALLBACK_CERTIFICATIONS,
  FALLBACK_STATS,
  type DynamicCertification,
} from '@/lib/public-data';

interface AboutData {
  heroTitle: string;
  heroSubtitle: string;
  heroImage: string;
  introduction: string;
  history: string;
  overview: string;
  mission: string;
  vision: string;
  coreValues: { title: string; description: string }[];
  statistics: { value: string; label: string; context: string }[];
  timeline: { year: string; title: string; description: string }[];
  achievements: { title: string; year: string; description: string }[];
  corporateImages: { title: string; url: string; caption: string }[];
}

interface TeamMemberData {
  _id: string;
  name: string;
  designation: string;
  department: string;
  profileImage?: string;
  biography: string;
}

interface TestimonialData {
  _id: string;
  authorName: string;
  role: string;
  company: string;
  divisionName?: string;
  quote: string;
}

const FALLBACK_ABOUT: AboutData = {
  heroTitle: 'Apex Holdings Limited',
  heroSubtitle: 'Central Management for Export-Oriented Industrial Enterprises',
  heroImage: '/images/hero-tower.jpg',
  introduction:
    'Apex Holdings Limited (AHL) is a holding company for the management of a wide range of manufacturing and export-oriented enterprises, ranging from Frozen & Convenience Foods, Textiles & Apparels, Chemicals & Agro businesses.',
  history:
    'The company was formed and registered in Bangladesh in 1998. The sponsors of AHL had set up its first export-oriented manufacturing enterprise in 1980 and have ever since grown into a sizable group of companies.',
  overview:
    'As the number of companies under management increased, AHL was established to facilitate strategic coordination, financial governance, compliance oversight, and global buyer partnerships across every individual enterprise.',
  mission:
    'To operate globally competitive, vertically integrated manufacturing enterprises that deliver consistent quality, timely delivery, and ethical value across food, apparel, agro, and industrial sectors.',
  vision:
    'To set the regional benchmark for sustainable industrial exports, circular resource management, and dignified workplace equity across Bangladesh.',
  coreValues: [
    {
      title: 'Operational Integrity',
      description: 'Transparent governance across 15+ business concerns and two publicly listed entities.',
    },
    {
      title: 'Environmental Stewardship',
      description: 'ZDHC chemical compliance, biological wastewater treatment, and GRS fiber recycling.',
    },
    {
      title: 'Workforce Dignity',
      description: 'Fair Wage Method developed alongside the ILO, medical care, and certified childcare.',
    },
  ],
  statistics: FALLBACK_STATS,
  timeline: [
    {
      year: '1979–1980',
      title: 'First Export Enterprise & Apex Foods Incorporation',
      description:
        'Apex Foods Limited incorporated (1979) and founding sponsors launched the group’s first export-oriented manufacturing unit.',
    },
    {
      year: '1994',
      title: 'Specialty Chemicals Expansion',
      description: 'Matex Bangladesh Limited commenced production of textile and leather auxiliaries.',
    },
    {
      year: '1998–1999',
      title: 'Formation of Apex Holdings Limited & Vertical Lingerie Setup',
      description: 'AHL registered in Bangladesh to unify group governance alongside Apex Lingerie Limited.',
    },
    {
      year: '2012–Present',
      title: 'Agro Innovation, 900,000 sq. ft. Knit Complex & Clean Energy',
      description:
        'Launched Apex Organic Soya, Apex Fashion Wear’s modern 900,000 sq. ft. complex, and Apex Renewable Energy.',
    },
  ],
  achievements: [
    {
      title: 'Largest Frozen Seafood Processor & Exporter in Bangladesh',
      year: 'Ongoing',
      description: 'Apex Foods Limited operates one of Asia’s most modern cold-chain seafood plants.',
    },
    {
      title: 'ILO Fair Wage Method Co-Development',
      year: 'Ongoing',
      description: 'Jointly developed structured wage-equity methodology with the International Labor Organization.',
    },
  ],
  corporateImages: [
    {
      title: 'Corporate Headquarters',
      url: '/images/hero-tower.jpg',
      caption: 'Shanta Skymark, 18 Gulshan Avenue, Dhaka',
    },
    {
      title: 'Knit Textile Complex',
      url: '/images/division-textiles.jpg',
      caption: 'Automated circular knitting operations',
    },
  ],
};

export default function AboutPageClient() {
  const [about, setAbout] = useState<AboutData>(FALLBACK_ABOUT);
  const [team, setTeam] = useState<TeamMemberData[]>([]);
  const [certifications, setCertifications] =
    useState<DynamicCertification[]>(FALLBACK_CERTIFICATIONS);
  const [testimonials, setTestimonials] = useState<TestimonialData[]>([]);

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      apiFetch<AboutData | null>('/about'),
      apiFetch<TeamMemberData[]>('/team'),
      apiFetch<DynamicCertification[]>('/certifications'),
      apiFetch<TestimonialData[]>('/testimonials'),
    ]).then(([aboutRes, teamRes, certRes, testRes]) => {
      if (!active) return;
      if (aboutRes.status === 'fulfilled' && aboutRes.value.data) {
        setAbout(aboutRes.value.data);
      }
      if (teamRes.status === 'fulfilled' && teamRes.value.data?.length) {
        setTeam(teamRes.value.data);
      }
      if (certRes.status === 'fulfilled' && certRes.value.data?.length) {
        setCertifications(certRes.value.data);
      }
      if (testRes.status === 'fulfilled' && testRes.value.data?.length) {
        setTestimonials(testRes.value.data);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <PublicPageShell>
      {/* Hero Banner */}
      <section className="relative overflow-hidden border-b border-slate-200 dark:border-slate-800 bg-slate-900 dark:bg-slate-950 py-16 sm:py-24">
        <Image
          src={about.heroImage || '/images/hero-tower.jpg'}
          alt={about.heroTitle}
          fill
          priority
          referrerPolicy="no-referrer"
          className="object-cover opacity-35"
        />
        <div className="relative mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 text-white">
          <p className="text-xs font-semibold uppercase tracking-widest text-sky-300">
            Corporate Profile · Est. 1980 / Registered 1998
          </p>
          <h1 className="mt-3 max-w-3xl font-display text-3xl font-bold tracking-tight sm:text-5xl [text-wrap:balance]">
            {about.heroTitle}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-200">
            {about.heroSubtitle}
          </p>
        </div>
      </section>

      {/* Statistics Strip */}
      <section className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 divide-y divide-slate-200 dark:divide-slate-800 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
            {(about.statistics?.length ? about.statistics : FALLBACK_STATS).map((stat) => (
              <div key={stat.label} className="py-7 lg:px-6 first:lg:pl-0 last:lg:pr-0">
                <div className="font-mono text-3xl font-bold tracking-tight text-slate-900 dark:text-white tabular-nums">
                  {stat.value}
                </div>
                <div className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">{stat.label}</div>
                <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{stat.context}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Group Overview, History, Mission & Vision */}
      <section className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 py-16">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7 space-y-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-400">
                  Group Introduction &amp; History
                </p>
                <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                  Four Decades of Export Manufacturing Leadership
                </h2>
              </div>
              <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">{about.introduction}</p>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">{about.history}</p>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">{about.overview}</p>
            </div>

            <div className="lg:col-span-5 space-y-4">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-6">
                <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                  Corporate Mission
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{about.mission}</p>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-6">
                <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                  Strategic Vision
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{about.vision}</p>
              </div>
            </div>
          </div>

          {/* Core Values */}
          {about.coreValues?.length > 0 && (
            <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-3">
              {about.coreValues.map((val, idx) => (
                <div key={val.title + idx} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-6">
                  <div className="flex items-center gap-2 text-xs font-mono font-semibold text-sky-700 dark:text-sky-400">
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    <span>0{idx + 1}</span>
                  </div>
                  <h3 className="mt-3 font-display text-base font-semibold text-slate-900 dark:text-white">
                    {val.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">{val.description}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Corporate Timeline & Achievements */}
      <section className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 py-16">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-400">
                Milestones
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                Corporate Growth Timeline
              </h2>
              <div className="mt-8 space-y-6 border-l border-slate-200 dark:border-slate-800 pl-6">
                {about.timeline.map((item, idx) => (
                  <div key={item.year + idx} className="relative">
                    <span className="font-mono text-xs font-semibold text-sky-700 dark:text-sky-400">
                      {item.year}
                    </span>
                    <h3 className="mt-1 font-display text-base font-semibold text-slate-900 dark:text-white">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 space-y-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-400">
                  Recognition &amp; Scale
                </p>
                <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                  Key Achievements
                </h2>
              </div>
              <div className="space-y-4">
                {about.achievements.map((ach, idx) => (
                  <div
                    key={ach.title + idx}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <Award className="h-4 w-4 text-sky-700 dark:text-sky-400" aria-hidden="true" />
                      <span className="font-mono text-xs text-slate-500 dark:text-slate-400">{ach.year}</span>
                    </div>
                    <h3 className="mt-2 font-display text-sm font-semibold text-slate-900 dark:text-white">
                      {ach.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {ach.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Leadership Team */}
      {team.length > 0 && (
        <section className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 py-16">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-400">
                  Governance &amp; Directorates
                </p>
                <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                  Executive &amp; Operational Leadership
                </h2>
              </div>
              <Users className="h-5 w-5 text-slate-400 dark:text-slate-500" aria-hidden="true" />
            </div>

            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
              {team.map((member) => (
                <div
                  key={member._id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-6 flex flex-col justify-between"
                >
                  <div>
                    {member.profileImage ? (
                      <div className="relative mb-4 h-14 w-14 overflow-hidden rounded-lg border border-slate-200 dark:border-slate-800">
                        <Image
                          src={member.profileImage}
                          alt={member.name}
                          fill
                          referrerPolicy="no-referrer"
                          className="object-cover"
                        />
                      </div>
                    ) : (
                      <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300">
                        <Building2 className="h-5 w-5" aria-hidden="true" />
                      </div>
                    )}
                    <p className="text-xs font-medium text-sky-700 dark:text-sky-400">{member.department}</p>
                    <h3 className="mt-1 font-display text-base font-semibold text-slate-900 dark:text-white">
                      {member.name}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{member.designation}</p>
                    <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {member.biography}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Corporate Facility Images + Certifications */}
      <section className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 py-16">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 space-y-14">
          {about.corporateImages?.length > 0 && (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {about.corporateImages.map((img, idx) => (
                <figure
                  key={img.url + idx}
                  className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900"
                >
                  <div className="relative aspect-[16/9] w-full bg-slate-200 dark:bg-slate-800">
                    <Image
                      src={img.url}
                      alt={img.title}
                      fill
                      referrerPolicy="no-referrer"
                      className="object-cover"
                    />
                  </div>
                  <figcaption className="p-4">
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">{img.title}</div>
                    {img.caption && <div className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">{img.caption}</div>}
                  </figcaption>
                </figure>
              ))}
            </div>
          )}

          <div>
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              Global Compliance &amp; Audit Standards
            </h2>
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {certifications.map((cert) => (
                <a
                  key={cert._id || cert.name}
                  href={cert.url || '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4 transition-colors hover:border-sky-600/60 dark:hover:border-sky-500/60 hover:bg-white dark:hover:bg-slate-800"
                >
                  <div className="font-display text-sm font-bold text-slate-900 dark:text-white">{cert.name}</div>
                  <div className="mt-1 text-xs text-slate-600 dark:text-slate-400">{cert.scope}</div>
                </a>
              ))}
            </div>
          </div>

          {testimonials.length > 0 && (
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                Global Partner Perspectives
              </h2>
              <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-2">
                {testimonials.map((t) => (
                  <blockquote
                    key={t._id}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-6"
                  >
                    <Quote className="h-5 w-5 text-sky-700 dark:text-sky-400" aria-hidden="true" />
                    <p className="mt-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                      &ldquo;{t.quote}&rdquo;
                    </p>
                    <footer className="mt-4 text-xs">
                      <span className="font-semibold text-slate-900 dark:text-white">{t.authorName}</span>
                      <span className="text-slate-500 dark:text-slate-400">
                        {' '}
                        · {t.role}, {t.company}
                      </span>
                    </footer>
                  </blockquote>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-900 p-8 text-white">
            <div>
              <h2 className="font-display text-xl font-bold">
                Explore Our Operating Divisions &amp; Export Units
              </h2>
              <p className="mt-1 text-sm text-slate-300">
                Inspect manufacturing capacities, subsidiaries, and product lines across all sectors.
              </p>
            </div>
            <Link
              href="/divisions"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-500 whitespace-nowrap shrink-0"
            >
              <span>Explore Our Businesses</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </PublicPageShell>
  );
}
