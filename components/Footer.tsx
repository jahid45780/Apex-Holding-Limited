import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import {
  FALLBACK_DIVISIONS,
  FALLBACK_SETTINGS,
  type DynamicDivision,
  type DynamicWebsiteSettings,
} from '@/lib/public-data';

interface FooterProps {
  settings?: DynamicWebsiteSettings;
  divisions?: DynamicDivision[];
}

export default function Footer({
  settings = FALLBACK_SETTINGS,
  divisions = FALLBACK_DIVISIONS,
}: FooterProps) {
  return (
    <footer className="bg-slate-50 py-12 text-slate-600 dark:bg-slate-950 dark:text-slate-400">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 border-b border-slate-200 pb-10 md:grid-cols-12 dark:border-slate-800">
          <div className="md:col-span-5">
            <div className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white">
              {settings.siteName}
            </div>
            <p className="mt-2.5 max-w-sm text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              {settings.footerDescription}
            </p>
          </div>

          <div className="md:col-span-3">
            <div className="text-xs font-semibold text-slate-900 dark:text-white">
              Quick Navigation
            </div>
            <ul className="mt-3 space-y-2 text-xs">
              {(settings.footerLinks || FALLBACK_SETTINGS.footerLinks).map((link) => (
                <li key={link.href + link.label}>
                  <Link
                    href={link.href}
                    className="hover:text-slate-900 hover:underline dark:hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/admin"
                  className="text-slate-500 hover:text-slate-900 hover:underline dark:text-slate-400 dark:hover:text-white"
                >
                  Admin Portal
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <div className="text-xs font-semibold text-slate-900 dark:text-white">
              Divisions &amp; Channels
            </div>
            <ul className="mt-3 space-y-2 text-xs">
              {divisions.map((div) => (
                <li key={div.slug}>
                  <Link
                    href={`/divisions/${div.slug}`}
                    className="hover:text-slate-900 hover:underline dark:hover:text-white"
                  >
                    {div.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-4 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between dark:text-slate-400">
          <div>
            Copyright &copy; {new Date().getFullYear()} {settings.footerCopyright}
          </div>

          <div className="flex flex-wrap items-center gap-5">
            {settings.socialLinks?.linkedin && (
              <a
                href={settings.socialLinks.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white"
              >
                <span>LinkedIn</span>
                <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
              </a>
            )}
            {settings.socialLinks?.facebook && (
              <a
                href={settings.socialLinks.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white"
              >
                <span>Facebook</span>
                <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
              </a>
            )}
            {settings.socialLinks?.instagram && (
              <a
                href={settings.socialLinks.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white"
              >
                <span>Instagram</span>
                <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
