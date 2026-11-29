'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api-client';
import {
  FALLBACK_DIVISIONS,
  FALLBACK_SETTINGS,
  type DynamicDivision,
  type DynamicWebsiteSettings,
} from '@/lib/public-data';
import Footer from './Footer';
import Navbar from './Navbar';

interface PublicPageShellProps {
  children: React.ReactNode;
  onSettingsLoaded?: (settings: DynamicWebsiteSettings) => void;
  onDivisionsLoaded?: (divisions: DynamicDivision[]) => void;
}

export default function PublicPageShell({
  children,
  onSettingsLoaded,
  onDivisionsLoaded,
}: PublicPageShellProps) {
  const [settings, setSettings] = useState<DynamicWebsiteSettings>(FALLBACK_SETTINGS);
  const [divisions, setDivisions] = useState<DynamicDivision[]>(FALLBACK_DIVISIONS);

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      apiFetch<DynamicWebsiteSettings | null>('/settings'),
      apiFetch<DynamicDivision[]>('/divisions'),
    ]).then(([setRes, divRes]) => {
      if (!active) return;
      if (setRes.status === 'fulfilled' && setRes.value.data) {
        setSettings(setRes.value.data);
        onSettingsLoaded?.(setRes.value.data);
      }
      if (divRes.status === 'fulfilled' && divRes.value.data?.length) {
        setDivisions(divRes.value.data);
        onDivisionsLoaded?.(divRes.value.data);
      }
    });
    return () => {
      active = false;
    };
  }, [onSettingsLoaded, onDivisionsLoaded]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Navbar
        logoUrl={settings.logoUrl}
        siteName={settings.siteName}
        navLinks={settings.navbarLinks}
      />
      <main className="flex-1 pt-16">{children}</main>
      <Footer settings={settings} divisions={divisions} />
    </div>
  );
}
