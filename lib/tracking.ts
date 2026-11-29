export interface PublicTrackingConfig {
  gtmEnabled: boolean;
  gtmContainerId: string;
  ga4Enabled: boolean;
  ga4MeasurementId: string;
  preferGtmOverDirectGa4: boolean;
  ga4TrackPageViews: boolean;
  ga4TrackEvents: {
    contactFormSubmission: boolean;
    productView: boolean;
    divisionView: boolean;
    ctaClick: boolean;
    brochureDownload: boolean;
  };
  metaPixelEnabled: boolean;
  metaPixelId: string;
  metaStandardEvents: {
    pageView: boolean;
    viewContent: boolean;
    contact: boolean;
    lead: boolean;
    completeRegistration: boolean;
  };
  metaCustomEvents: { name: string; trigger: string; isEnabled: boolean }[];
  requireCookieConsent: boolean;
}

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
    __apexTrackingConfig?: PublicTrackingConfig | null;
    __apexConsentGranted?: boolean;
  }
}

export type TrackableEventName =
  | 'page_view'
  | 'contact_form_submission'
  | 'product_view'
  | 'division_view'
  | 'cta_click'
  | 'brochure_download'
  | 'career_application';

export function trackEvent(
  eventName: TrackableEventName,
  params: Record<string, string | number | boolean> = {}
): void {
  if (typeof window === 'undefined') return;
  const config = window.__apexTrackingConfig;
  if (!config) return;
  if (config.requireCookieConsent && !window.__apexConsentGranted) return;

  const gtmActive = Boolean(config.gtmEnabled && config.gtmContainerId);
  const suppressDirectGa4 = Boolean(gtmActive && config.preferGtmOverDirectGa4);

  // 1. GTM DataLayer (centralized preferred method)
  if (gtmActive) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      event: eventName,
      ...params,
    });
  }

  // 2. Direct GA4 (fires when GTM is off OR when preferGtmOverDirectGa4 is explicitly disabled)
  if (
    config.ga4Enabled &&
    config.ga4MeasurementId &&
    !suppressDirectGa4 &&
    typeof window.gtag === 'function'
  ) {
    const eventFlags = config.ga4TrackEvents;
    const allowed =
      eventName === 'page_view'
        ? config.ga4TrackPageViews
        : eventName === 'contact_form_submission'
        ? eventFlags?.contactFormSubmission
        : eventName === 'product_view'
        ? eventFlags?.productView
        : eventName === 'division_view'
        ? eventFlags?.divisionView
        : eventName === 'cta_click'
        ? eventFlags?.ctaClick
        : eventName === 'brochure_download'
        ? eventFlags?.brochureDownload
        : true;

    if (allowed) {
      window.gtag('event', eventName, params);
    }
  }

  // 3. Meta Pixel Standard & Custom Events
  if (config.metaPixelEnabled && config.metaPixelId && typeof window.fbq === 'function') {
    const std = config.metaStandardEvents;
    if (eventName === 'page_view' && std?.pageView) {
      window.fbq('track', 'PageView');
    } else if ((eventName === 'product_view' || eventName === 'division_view') && std?.viewContent) {
      window.fbq('track', 'ViewContent', params);
    } else if (eventName === 'contact_form_submission') {
      if (std?.contact) window.fbq('track', 'Contact', params);
      if (std?.lead) window.fbq('track', 'Lead', params);
    } else if (eventName === 'career_application' && std?.completeRegistration) {
      window.fbq('track', 'CompleteRegistration', params);
    }

    if (Array.isArray(config.metaCustomEvents)) {
      for (const custom of config.metaCustomEvents) {
        if (custom?.isEnabled && custom.name && custom.trigger === eventName) {
          window.fbq('trackCustom', custom.name, params);
        }
      }
    }
  }
}
