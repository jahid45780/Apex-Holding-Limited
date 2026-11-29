'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { FALLBACK_SETTINGS, type DynamicNavLink } from '@/lib/public-data';
import ThemeToggle from './ThemeToggle';

interface NavbarProps {
  logoUrl?: string;
  siteName?: string;
  navLinks?: DynamicNavLink[];
  onSelectCareer?: () => void;
  onSelectContact?: () => void;
}

export default function Navbar({
  logoUrl = FALLBACK_SETTINGS.logoUrl,
  siteName = FALLBACK_SETTINGS.siteName,
  navLinks = FALLBACK_SETTINGS.navbarLinks,
  onSelectCareer,
  onSelectContact,
}: NavbarProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const isHomePage = pathname === '/';

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const enabledLinks = navLinks
    .filter((l) => l.isEnabled !== false)
    .sort((a, b) => a.order - b.order);

  const handleLinkClick = (link: DynamicNavLink) => {
    setMobileOpen(false);
    if (link.id === 'careers' && onSelectCareer) onSelectCareer();
    if (link.id === 'contact' && onSelectContact) onSelectContact();
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-colors duration-200 ${
        isScrolled || !isHomePage
          ? 'border-b border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900'
          : 'border-b border-white/35 bg-white/90 shadow-xs dark:border-slate-800/80 dark:bg-slate-900/90'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        {/* Left Brand Zone: Official Apex Holdings Limited Logo */}
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center shrink-0 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900"
        >
          <Image
            src={logoUrl || '/images/apex-logo.png'}
            alt={siteName}
            width={240}
            height={44}
            priority
            referrerPolicy="no-referrer"
            className="h-9 w-auto object-contain dark:invert"
          />
        </Link>

        {/* Right Navigation Links + Theme Toggle */}
        <div className="hidden lg:flex items-center gap-5 xl:gap-6">
          <nav
            aria-label="Primary Navigation"
            className="flex items-center gap-5 xl:gap-6 text-xs font-medium tracking-wider uppercase"
          >
            {enabledLinks.map((link) => {
              const isActive =
                link.href === '/'
                  ? pathname === '/'
                  : pathname === link.href || pathname?.startsWith(`${link.href}/`);

              return (
                <Link
                  key={link.id}
                  href={link.href}
                  target={link.openInNewTab ? '_blank' : undefined}
                  rel={link.openInNewTab ? 'noopener noreferrer' : undefined}
                  onClick={() => handleLinkClick(link)}
                  className={`relative py-2 whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 rounded-sm ${
                    isActive
                      ? 'text-sky-700 dark:text-sky-400 font-semibold after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-sky-600 dark:after:bg-sky-400'
                      : 'text-slate-800 hover:text-sky-700 dark:text-slate-200 dark:hover:text-sky-400'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <ThemeToggle />
        </div>

        {/* Mobile Controls */}
        <div className="flex items-center gap-2 lg:hidden">
          <ThemeToggle className="h-11 w-11" />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex items-center justify-center rounded-lg border border-slate-300/80 bg-white/90 p-2 text-slate-800 transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 min-h-[44px] min-w-[44px] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-3 shadow-md dark:border-slate-800 dark:bg-slate-900">
          <nav aria-label="Mobile Navigation" className="flex flex-col gap-1">
            {enabledLinks.map((link) => {
              const isActive =
                link.href === '/'
                  ? pathname === '/'
                  : pathname === link.href || pathname?.startsWith(`${link.href}/`);

              return (
                <Link
                  key={link.id}
                  href={link.href}
                  onClick={() => handleLinkClick(link)}
                  className={`flex min-h-[44px] items-center rounded-md px-3 text-xs font-medium tracking-wider uppercase ${
                    isActive
                      ? 'bg-sky-50 text-sky-700 font-semibold dark:bg-sky-950/60 dark:text-sky-400'
                      : 'text-slate-800 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
