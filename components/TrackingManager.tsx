'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { usePathname } from 'next/navigation';
import { apiFetch } from '@/lib/api-client';
import { trackEvent, type PublicTrackingConfig } from '@/lib/tracking';

const CONSENT_COOKIE_KEY = 'apex_cookie_consent';
const CONSENT_EVENT = 'apex-consent-changed';

function readConsentCookie(): 'accepted' | 'rejected' | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(/(?:^|;\s*)apex_cookie_consent=([^;]+)/);
  if (!match) return null;
  return match[1] === 'accepted' ? 'accepted' : match[1] === 'rejected' ? 'rejected' : null;
}

function writeConsentCookie(value: 'accepted' | 'rejected') {
  if (typeof document === 'undefined') return;
  document.cookie = `${CONSENT_COOKIE_KEY}=${value}; path=/; max-age=${60 * 60 * 24 * 180}; SameSite=Lax`;
  window.dispatchEvent(new Event(CONSENT_EVENT));
}

function subscribeConsent(callback: () => void) {
  window.addEventListener(CONSENT_EVENT, callback);
  return () => window.removeEventListener(CONSENT_EVENT, callback);
}

export default function TrackingManager() {
  const pathname = usePathname();
  const [config, setConfig] = useState<PublicTrackingConfig | null>(null);
  const [scriptsLoaded, setScriptsLoaded] = useState(false);
  const lastTrackedPathRef = useRef<string | null>(null);

  const consent = useSyncExternalStore(
    subscribeConsent,
    readConsentCookie,
    () => 'rejected' as const
  );

  const isAdminRoute = pathname?.startsWith('/admin');

  useEffect(() => {
    let mounted = true;
    apiFetch<PublicTrackingConfig | null>('/tracking')
      .then((res) => {
        if (!mounted) return;
        setConfig(res.data);
        window.__apexTrackingConfig = res.data;
      })
      .catch(() => {
        // DB unconfigured or tracking disabled
      });
    return () => {
      mounted = false;
    };
  }, []);

  const hasAnyTracking = Boolean(
    config &&
      ((config.gtmEnabled && config.gtmContainerId) ||
        (config.ga4Enabled && config.ga4MeasurementId) ||
        (config.metaPixelEnabled && config.metaPixelId))
  );

  const isConsented = Boolean(
    config && (!config.requireCookieConsent || consent === 'accepted')
  );

  useEffect(() => {
    if (isAdminRoute || !config || !hasAnyTracking || !isConsented || scriptsLoaded) {
      return;
    }

    window.__apexConsentGranted = true;

    const gtmValid = Boolean(
      config.gtmEnabled &&
        config.gtmContainerId &&
        /^GTM-[A-Z0-9]+$/i.test(config.gtmContainerId)
    );
    const suppressDirectGa4 = Boolean(gtmValid && config.preferGtmOverDirectGa4);

    if (gtmValid) {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
      const script = document.createElement('script');
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(config.gtmContainerId)}`;
      document.head.appendChild(script);
    }

    if (
      config.ga4Enabled &&
      config.ga4MeasurementId &&
      !suppressDirectGa4 &&
      /^G-[A-Z0-9]+$/i.test(config.ga4MeasurementId)
    ) {
      const script = document.createElement('script');
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(config.ga4MeasurementId)}`;
      document.head.appendChild(script);

      window.dataLayer = window.dataLayer || [];
      window.gtag = function (...args: unknown[]) {
        window.dataLayer?.push(args as unknown as Record<string, unknown>);
      };
      window.gtag('js', new Date());
      window.gtag('config', config.ga4MeasurementId, {
        send_page_view: config.ga4TrackPageViews,
      });
    }

    if (config.metaPixelEnabled && config.metaPixelId && /^\d{10,20}$/.test(config.metaPixelId)) {
      const fbScript = document.createElement('script');
      fbScript.async = true;
      fbScript.src = 'https://connect.facebook.net/en_US/fbevents.js';
      document.head.appendChild(fbScript);

      type FbqStub = ((...args: unknown[]) => void) & {
        queue?: unknown[];
        loaded?: boolean;
        version?: string;
        push?: (...args: unknown[]) => void;
      };
      const n: FbqStub = function (...args: unknown[]) {
        n.queue = n.queue || [];
        n.queue.push(args);
      };
      n.push = n;
      n.loaded = true;
      n.version = '2.0';
      n.queue = [];
      window.fbq = n;
      window.fbq('init', config.metaPixelId);
      if (config.metaStandardEvents?.pageView) {
        window.fbq('track', 'PageView');
      }
    }

    lastTrackedPathRef.current = pathname || '/';
    const id = window.setTimeout(() => setScriptsLoaded(true), 0);
    return () => window.clearTimeout(id);
  }, [config, hasAnyTracking, isConsented, isAdminRoute, scriptsLoaded, pathname]);

  useEffect(() => {
    if (isAdminRoute || !scriptsLoaded) return;
    const currentPath = pathname || '/';
    if (lastTrackedPathRef.current === currentPath) return;
    lastTrackedPathRef.current = currentPath;
    trackEvent('page_view', { page_path: currentPath });
  }, [pathname, isAdminRoute, scriptsLoaded]);

  if (isAdminRoute || !hasAnyTracking || !config?.requireCookieConsent || consent !== null) {
    return null;
  }

  return (
    <div
      role="region"
      aria-label="Cookie and tracking preferences"
      className="fixed bottom-3 inset-x-3 z-40 mx-auto max-w-[960px] rounded-xl border border-slate-200 bg-white/95 px-4 py-3 shadow-lg backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95 sm:flex sm:items-center sm:justify-between sm:gap-6"
    >
      <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
        We use essential cookies and optional analytics (GTM / GA4 / Meta Pixel) to improve our
        corporate services. Manage your tracking consent below.
      </p>
      <div className="mt-2.5 flex items-center gap-2 shrink-0 sm:mt-0">
        <button
          type="button"
          onClick={() => {
            writeConsentCookie('rejected');
            window.__apexConsentGranted = false;
          }}
          className="min-h-[36px] rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-800 whitespace-nowrap"
        >
          Essential Only
        </button>
        <button
          type="button"
          onClick={() => {
            writeConsentCookie('accepted');
            window.__apexConsentGranted = true;
          }}
          className="min-h-[36px] rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-sky-700 dark:bg-sky-600 dark:hover:bg-sky-500 whitespace-nowrap"
        >
          Accept Analytics
        </button>
      </div>
    </div>
  );
}
