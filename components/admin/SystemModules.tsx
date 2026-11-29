'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  CheckCircle2,
  KeyRound,
  Loader2,
  Plus,
  Save,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { apiFetch } from '@/lib/api-client';
import type { DynamicWebsiteSettings } from '@/lib/public-data';
import { ConfirmDialog, MediaField, ModuleHeader } from './AdminUI';

type NotifyFn = (type: 'success' | 'error', text: string) => void;

// ============================================================================
// MODULE 17: SEO MANAGEMENT
// ============================================================================
interface SeoDoc {
  _id?: string;
  pageKey: string;
  slug: string;
  title: string;
  metaDescription: string;
  keywords: string[];
  canonicalUrl: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  twitterCard: 'summary' | 'summary_large_image';
  robotsIndex: boolean;
  robotsFollow: boolean;
  structuredDataJson: string;
}

const DEFAULT_SEO: SeoDoc = {
  pageKey: 'home',
  slug: '/',
  title: 'Apex Holdings Limited — Export Manufacturing & Corporate Management',
  metaDescription: '',
  keywords: [],
  canonicalUrl: '',
  ogTitle: '',
  ogDescription: '',
  ogImage: '/images/hero-tower.jpg',
  twitterCard: 'summary_large_image',
  robotsIndex: true,
  robotsFollow: true,
  structuredDataJson: '',
};

export function SeoModule({ notify }: { notify: NotifyFn }) {
  const [items, setItems] = useState<SeoDoc[]>([]);
  const [form, setForm] = useState<SeoDoc>(DEFAULT_SEO);
  const [keywordsText, setKeywordsText] = useState('');
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<SeoDoc | null>(null);

  const load = useCallback(() => {
    apiFetch<SeoDoc[]>('/seo/admin')
      .then((res) => setItems(res.data || []))
      .catch((err) => notify('error', err instanceof Error ? err.message : 'Load failed'));
  }, [notify]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.structuredDataJson?.trim()) {
      try {
        JSON.parse(form.structuredDataJson);
      } catch {
        notify('error', 'Structured Data JSON-LD must be valid JSON.');
        return;
      }
    }
    setSaving(true);
    try {
      await apiFetch('/seo', {
        method: 'PUT',
        body: JSON.stringify({
          ...form,
          keywords: keywordsText
            .split(',')
            .map((k) => k.trim())
            .filter(Boolean),
        }),
      });
      notify('success', `SEO metadata saved for "${form.pageKey}".`);
      load();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <ModuleHeader
        title="SEO & Structured Data Management"
        description="Configure per-page meta titles, descriptions, OpenGraph tags, Twitter cards, robots directives, and JSON-LD."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-slate-200 bg-white p-4 lg:col-span-4 space-y-2 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs font-semibold text-slate-800 pb-2 border-b border-slate-200 dark:border-slate-800 dark:text-slate-200">
            Configured Pages
          </div>
          {['home', 'about', 'divisions', 'products', 'sustainability', 'csr', 'careers', 'contact'].map(
            (key) => {
              const existing = items.find((i) => i.pageKey === key);
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    if (existing) {
                      setForm(existing);
                      setKeywordsText((existing.keywords || []).join(', '));
                    } else {
                      setForm({
                        ...DEFAULT_SEO,
                        pageKey: key,
                        slug: key === 'home' ? '/' : `/${key}`,
                      });
                      setKeywordsText('');
                    }
                  }}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs ${
                    form.pageKey === key
                      ? 'bg-slate-900 text-white font-semibold dark:bg-sky-600'
                      : 'text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  <span className="capitalize">{key}</span>
                  <span className="font-mono text-[10px] opacity-75">
                    {existing ? 'Configured' : 'Default'}
                  </span>
                </button>
              );
            }
          )}
        </div>

        <form
          onSubmit={handleSave}
          className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-8 space-y-4 dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Page Key</label>
              <input
                type="text"
                required
                value={form.pageKey}
                onChange={(e) => setForm({ ...form, pageKey: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Route Slug</label>
              <input
                type="text"
                required
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Meta Title *</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Meta Description</label>
            <textarea
              rows={2}
              value={form.metaDescription}
              onChange={(e) => setForm({ ...form, metaDescription: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Keywords (comma-separated)
              </label>
              <input
                type="text"
                value={keywordsText}
                onChange={(e) => setKeywordsText(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Canonical URL</label>
              <input
                type="text"
                value={form.canonicalUrl}
                onChange={(e) => setForm({ ...form, canonicalUrl: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">OpenGraph Title</label>
              <input
                type="text"
                value={form.ogTitle}
                onChange={(e) => setForm({ ...form, ogTitle: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Twitter Card Type</label>
              <select
                value={form.twitterCard}
                onChange={(e) =>
                  setForm({
                    ...form,
                    twitterCard: e.target.value as 'summary' | 'summary_large_image',
                  })
                }
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                <option value="summary_large_image">summary_large_image</option>
                <option value="summary">summary</option>
              </select>
            </div>
          </div>

          <MediaField
            label="OpenGraph Social Share Image"
            value={form.ogImage}
            folder="seo"
            onChange={(url) => setForm({ ...form, ogImage: url })}
          />

          <div className="flex flex-wrap gap-6 pt-1">
            <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={form.robotsIndex}
                onChange={(e) => setForm({ ...form, robotsIndex: e.target.checked })}
              />
              <span>Allow Indexing (index)</span>
            </label>
            <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={form.robotsFollow}
                onChange={(e) => setForm({ ...form, robotsFollow: e.target.checked })}
              />
              <span>Allow Link Following (follow)</span>
            </label>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Schema.org JSON-LD Structured Data (optional)
              </label>
              <button
                type="button"
                onClick={() =>
                  setForm({
                    ...form,
                    structuredDataJson: JSON.stringify(
                      {
                        '@context': 'https://schema.org',
                        '@type': 'WebPage',
                        name: form.title,
                        description: form.metaDescription,
                      },
                      null,
                      2
                    ),
                  })
                }
                className="text-[11px] font-semibold text-sky-700 hover:underline dark:text-sky-400"
              >
                Insert Template
              </button>
            </div>
            <textarea
              rows={4}
              value={form.structuredDataJson || ''}
              onChange={(e) => setForm({ ...form, structuredDataJson: e.target.value })}
              placeholder='{"@context":"https://schema.org","@type":"WebPage","name":"..."}'
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            {form._id ? (
              <button
                type="button"
                onClick={() => setDeleteTarget(form)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 dark:border-red-900/60 dark:text-red-400 dark:hover:bg-red-950/60"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Delete SEO Override</span>
              </button>
            ) : (
              <span />
            )}
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-lg bg-sky-700 px-5 py-2 text-xs font-semibold text-white hover:bg-sky-800 dark:bg-sky-600 dark:hover:bg-sky-500"
            >
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
              <span>Save Page SEO</span>
            </button>
          </div>
        </form>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete SEO Override"
        message={`Revert "${deleteTarget?.pageKey}" back to default metadata?`}
        onConfirm={async () => {
          if (!deleteTarget?._id) return;
          try {
            await apiFetch(`/seo/${deleteTarget._id}`, { method: 'DELETE' });
            notify('success', `SEO override removed for "${deleteTarget.pageKey}".`);
            setDeleteTarget(null);
            setForm({
              ...DEFAULT_SEO,
              pageKey: deleteTarget.pageKey,
              slug: deleteTarget.slug,
            });
            setKeywordsText('');
            load();
          } catch (err) {
            notify('error', err instanceof Error ? err.message : 'Delete failed.');
          }
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

// ============================================================================
// MODULES 18 & 19: GOOGLE ANALYTICS / GTM & META PIXEL INTEGRATION
// ============================================================================
interface TrackingForm {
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

export function TrackingModule({
  notify,
  initialFocus = 'all',
}: {
  notify: NotifyFn;
  initialFocus?: 'gtm' | 'meta' | 'all';
}) {
  const [form, setForm] = useState<TrackingForm | null>(null);
  const [saving, setSaving] = useState(false);
  const [testResult, setTestResult] = useState<{
    gtmReady: boolean;
    ga4Ready: boolean;
    metaPixelReady: boolean;
    deduplicationActive?: boolean;
  } | null>(null);

  useEffect(() => {
    apiFetch<TrackingForm | null>('/tracking/admin')
      .then((res) =>
        setForm(
          res.data || {
            gtmEnabled: false,
            gtmContainerId: '',
            ga4Enabled: false,
            ga4MeasurementId: '',
            preferGtmOverDirectGa4: true,
            ga4TrackPageViews: true,
            ga4TrackEvents: {
              contactFormSubmission: true,
              productView: true,
              divisionView: true,
              ctaClick: true,
              brochureDownload: true,
            },
            metaPixelEnabled: false,
            metaPixelId: '',
            metaStandardEvents: {
              pageView: true,
              viewContent: true,
              contact: true,
              lead: true,
              completeRegistration: false,
            },
            metaCustomEvents: [],
            requireCookieConsent: true,
          }
        )
      )
      .catch((err) => notify('error', err instanceof Error ? err.message : 'Load failed'));
  }, [notify]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    try {
      await apiFetch('/tracking', { method: 'PUT', body: JSON.stringify(form) });
      const testRes = await apiFetch<typeof testResult>('/tracking/test');
      setTestResult(testRes.data);
      notify('success', 'Analytics & Pixel configuration saved and verified.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Validation failed.');
    } finally {
      setSaving(false);
    }
  };

  if (!form) return <div className="py-10 text-center text-xs text-slate-500 dark:text-slate-400">Loading tracking...</div>;

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <ModuleHeader
        title={
          initialFocus === 'meta'
            ? 'Facebook / Meta Pixel Integration'
            : 'Google Tag Manager, GA4 & Meta Pixel'
        }
        description="Configure analytics container IDs, prevent duplicate GA4 firing inside GTM, and enforce cookie consent."
        action={
          <button
            type="submit"
            disabled={saving}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-sky-700 px-5 py-1.5 text-xs font-semibold text-white hover:bg-sky-800 dark:bg-sky-600 dark:hover:bg-sky-500"
          >
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            <span>Save &amp; Verify Tags</span>
          </button>
        }
      />

      {testResult && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-900 flex flex-wrap items-center gap-4 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-200">
          <CheckCircle2 className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
          <span>GTM Ready: {testResult.gtmReady ? 'Yes' : 'Off/Invalid'}</span>
          <span>GA4 Ready: {testResult.ga4Ready ? 'Yes' : 'Off/Invalid'}</span>
          <span>Meta Pixel Ready: {testResult.metaPixelReady ? 'Yes' : 'Off/Invalid'}</span>
          {testResult.deduplicationActive && (
            <span>GTM Deduplication Active (Direct GA4 suppressed)</span>
          )}
        </div>
      )}

      {/* GTM & GA4 */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-200 pb-3 dark:border-slate-800">
          <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
            Google Tag Manager &amp; Google Analytics 4
          </h3>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-2 dark:border-slate-800 dark:bg-slate-950">
            <label className="flex items-center justify-between text-xs font-semibold text-slate-900 dark:text-white">
              <span>Enable Google Tag Manager (GTM)</span>
              <input
                type="checkbox"
                checked={form.gtmEnabled}
                onChange={(e) => setForm({ ...form, gtmEnabled: e.target.checked })}
              />
            </label>
            <input
              type="text"
              placeholder="GTM-XXXXXXX"
              value={form.gtmContainerId}
              onChange={(e) => setForm({ ...form, gtmContainerId: e.target.value.toUpperCase() })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-2 dark:border-slate-800 dark:bg-slate-950">
            <label className="flex items-center justify-between text-xs font-semibold text-slate-900 dark:text-white">
              <span>Enable Google Analytics 4 (GA4)</span>
              <input
                type="checkbox"
                checked={form.ga4Enabled}
                onChange={(e) => setForm({ ...form, ga4Enabled: e.target.checked })}
              />
            </label>
            <input
              type="text"
              placeholder="G-XXXXXXXXXX"
              value={form.ga4MeasurementId}
              onChange={(e) => setForm({ ...form, ga4MeasurementId: e.target.value.toUpperCase() })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-6 text-xs text-slate-700 dark:text-slate-300">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={form.preferGtmOverDirectGa4}
              onChange={(e) => setForm({ ...form, preferGtmOverDirectGa4: e.target.checked })}
            />
            <span>Prevent duplicate GA4 script when GTM is enabled</span>
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={form.ga4TrackPageViews}
              onChange={(e) => setForm({ ...form, ga4TrackPageViews: e.target.checked })}
            />
            <span>Track Page Views</span>
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={form.requireCookieConsent}
              onChange={(e) => setForm({ ...form, requireCookieConsent: e.target.checked })}
            />
            <span>Require Public Cookie Consent Banner</span>
          </label>
        </div>

        <div className="border-t border-slate-200 pt-4 dark:border-slate-800">
          <div className="text-xs font-semibold text-slate-800 mb-2 dark:text-slate-200">
            GA4 / DataLayer Conversion &amp; Engagement Events
          </div>
          <div className="flex flex-wrap gap-5 text-xs text-slate-700 dark:text-slate-300">
            {(
              [
                ['contactFormSubmission', 'Contact Form Submission'],
                ['productView', 'Product View'],
                ['divisionView', 'Division View'],
                ['ctaClick', 'CTA Click'],
                ['brochureDownload', 'Brochure Download'],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.ga4TrackEvents?.[key] ?? true}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      ga4TrackEvents: {
                        ...form.ga4TrackEvents,
                        [key]: e.target.checked,
                      },
                    })
                  }
                />
                <span>{label}</span>
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* Meta Pixel */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
          <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
            Facebook / Meta Pixel Integration
          </h3>
          <label className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-white">
            <input
              type="checkbox"
              checked={form.metaPixelEnabled}
              onChange={(e) => setForm({ ...form, metaPixelEnabled: e.target.checked })}
            />
            <span>Enable Meta Pixel</span>
          </label>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Meta Pixel ID (10–20 digits)
          </label>
          <input
            type="text"
            placeholder="e.g., 123456789012345"
            value={form.metaPixelId}
            onChange={(e) => setForm({ ...form, metaPixelId: e.target.value })}
            className="mt-1 max-w-sm rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
          />
        </div>

        <div className="flex flex-wrap gap-5 text-xs text-slate-700 pt-1 dark:text-slate-300">
          {(
            [
              ['pageView', 'PageView'],
              ['viewContent', 'ViewContent'],
              ['contact', 'Contact'],
              ['lead', 'Lead'],
              ['completeRegistration', 'CompleteRegistration'],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.metaStandardEvents[key]}
                onChange={(e) =>
                  setForm({
                    ...form,
                    metaStandardEvents: {
                      ...form.metaStandardEvents,
                      [key]: e.target.checked,
                    },
                  })
                }
              />
              <span>{label}</span>
            </label>
          ))}
        </div>

        <div className="border-t border-slate-200 pt-4 space-y-3 dark:border-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">Custom Meta Pixel Events</span>
            <button
              type="button"
              onClick={() =>
                setForm({
                  ...form,
                  metaCustomEvents: [
                    ...(form.metaCustomEvents || []),
                    { name: 'B2B_RFx_Inquiry', trigger: 'contact_form_submission', isEnabled: true },
                  ],
                })
              }
              className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 dark:text-sky-400"
            >
              <Plus className="h-3.5 w-3.5" /> Add Custom Event
            </button>
          </div>
          {(form.metaCustomEvents || []).map((ev, idx) => (
            <div key={idx} className="grid grid-cols-1 gap-2 sm:grid-cols-12 items-center rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
              <input
                type="text"
                placeholder="Event Name"
                value={ev.name}
                onChange={(e) => {
                  const next = [...form.metaCustomEvents];
                  next[idx] = { ...ev, name: e.target.value };
                  setForm({ ...form, metaCustomEvents: next });
                }}
                className="sm:col-span-5 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
              />
              <select
                value={ev.trigger}
                onChange={(e) => {
                  const next = [...form.metaCustomEvents];
                  next[idx] = { ...ev, trigger: e.target.value };
                  setForm({ ...form, metaCustomEvents: next });
                }}
                className="sm:col-span-4 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                <option value="contact_form_submission">contact_form_submission</option>
                <option value="product_view">product_view</option>
                <option value="division_view">division_view</option>
                <option value="brochure_download">brochure_download</option>
                <option value="career_application">career_application</option>
                <option value="cta_click">cta_click</option>
              </select>
              <label className="sm:col-span-2 flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={ev.isEnabled}
                  onChange={(e) => {
                    const next = [...form.metaCustomEvents];
                    next[idx] = { ...ev, isEnabled: e.target.checked };
                    setForm({ ...form, metaCustomEvents: next });
                  }}
                />
                <span>Active</span>
              </label>
              <button
                type="button"
                onClick={() =>
                  setForm({
                    ...form,
                    metaCustomEvents: form.metaCustomEvents.filter((_, i) => i !== idx),
                  })
                }
                className="sm:col-span-1 text-red-700 justify-self-end dark:text-red-400"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </form>
  );
}

// ============================================================================
// MODULE 20: WEBSITE SETTINGS
// ============================================================================
export function WebsiteSettingsModule({ notify }: { notify: NotifyFn }) {
  const [settings, setSettings] = useState<DynamicWebsiteSettings | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiFetch<DynamicWebsiteSettings | null>('/settings/admin')
      .then((res) => {
        if (res.data) setSettings(res.data);
      })
      .catch((err) => notify('error', err instanceof Error ? err.message : 'Load failed'));
  }, [notify]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    try {
      await apiFetch('/settings', { method: 'PUT', body: JSON.stringify(settings) });
      notify('success', 'Website branding & footer settings updated.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  if (!settings) return <div className="py-10 text-center text-xs text-slate-500 dark:text-slate-400">Loading...</div>;

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <ModuleHeader
        title="Website Branding & Footer Settings"
        description="Configure global company title, logos, tagline, footer copy, and footer navigation links."
        action={
          <button
            type="submit"
            disabled={saving}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-sky-700 px-5 py-1.5 text-xs font-semibold text-white hover:bg-sky-800 dark:bg-sky-600 dark:hover:bg-sky-500"
          >
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            <span>Save Settings</span>
          </button>
        }
      />

      <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Corporate Site Name</label>
            <input
              type="text"
              value={settings.siteName}
              onChange={(e) => setSettings({ ...settings, siteName: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Tagline</label>
            <input
              type="text"
              value={settings.tagline}
              onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <MediaField
            label="Corporate Logo"
            value={settings.logoUrl}
            folder="branding"
            onChange={(url) => setSettings({ ...settings, logoUrl: url })}
          />
          <MediaField
            label="Favicon"
            value={settings.faviconUrl}
            folder="branding"
            onChange={(url) => setSettings({ ...settings, faviconUrl: url })}
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Footer Description</label>
          <textarea
            rows={2}
            value={settings.footerDescription}
            onChange={(e) => setSettings({ ...settings, footerDescription: e.target.value })}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Footer Copyright Line</label>
          <input
            type="text"
            value={settings.footerCopyright}
            onChange={(e) => setSettings({ ...settings, footerCopyright: e.target.value })}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>

        <div className="border-t border-slate-200 pt-4 space-y-3 dark:border-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">Footer Quick Links</span>
            <button
              type="button"
              onClick={() =>
                setSettings({
                  ...settings,
                  footerLinks: [...(settings.footerLinks || []), { label: 'New Page', href: '/' }],
                })
              }
              className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 dark:text-sky-400"
            >
              <Plus className="h-3.5 w-3.5" /> Add Footer Link
            </button>
          </div>
          {(settings.footerLinks || []).map((link, idx) => (
            <div key={idx} className="grid grid-cols-1 gap-2 sm:grid-cols-12 items-center rounded-lg border border-slate-200 bg-slate-50 p-2.5 dark:border-slate-800 dark:bg-slate-950">
              <input
                type="text"
                placeholder="Label"
                value={link.label}
                onChange={(e) => {
                  const next = [...(settings.footerLinks || [])];
                  next[idx] = { ...link, label: e.target.value };
                  setSettings({ ...settings, footerLinks: next });
                }}
                className="sm:col-span-5 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
              />
              <input
                type="text"
                placeholder="/route"
                value={link.href}
                onChange={(e) => {
                  const next = [...(settings.footerLinks || [])];
                  next[idx] = { ...link, href: e.target.value };
                  setSettings({ ...settings, footerLinks: next });
                }}
                className="sm:col-span-6 rounded border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
              />
              <button
                type="button"
                onClick={() =>
                  setSettings({
                    ...settings,
                    footerLinks: (settings.footerLinks || []).filter((_, i) => i !== idx),
                  })
                }
                aria-label="Remove footer link"
                className="sm:col-span-1 text-red-700 justify-self-end dark:text-red-400"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </form>
  );
}

// ============================================================================
// MODULE 21: ADMIN PROFILE & PASSWORD
// ============================================================================
export function AdminProfileModule({
  admin,
  notify,
  onProfileUpdated,
}: {
  admin: { name: string; email: string; role: string; designation: string; avatarUrl?: string };
  notify: NotifyFn;
  onProfileUpdated: () => void;
}) {
  const [name, setName] = useState(admin.name);
  const [designation, setDesignation] = useState(admin.designation || '');
  const [avatarUrl, setAvatarUrl] = useState(admin.avatarUrl || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/auth/profile', {
        method: 'PATCH',
        body: JSON.stringify({ name, designation, avatarUrl }),
      });
      notify('success', 'Admin profile updated.');
      onProfileUpdated();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Profile update failed.');
    }
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      setCurrentPassword('');
      setNewPassword('');
      notify('success', 'Password changed successfully.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Password update failed.');
    }
  };

  return (
    <div className="space-y-6">
      <ModuleHeader
        title="Administrator Profile & Security"
        description={`Signed in as ${admin.email} (${admin.role}).`}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <form onSubmit={saveProfile} className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">Profile Details</h3>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Designation</label>
            <input
              type="text"
              value={designation}
              onChange={(e) => setDesignation(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>
          <MediaField
            label="Avatar Image"
            value={avatarUrl}
            folder="avatars"
            onChange={(url) => setAvatarUrl(url)}
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-5 py-2 text-xs font-semibold text-white hover:bg-sky-700 dark:bg-sky-600 dark:hover:bg-sky-500"
          >
            <Save className="h-3.5 w-3.5" />
            <span>Update Profile</span>
          </button>
        </form>

        <form onSubmit={changePassword} className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">Change Password</h3>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Current Password</label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              New Password (min 8 chars)
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-lg bg-sky-700 px-5 py-2 text-xs font-semibold text-white hover:bg-sky-800 dark:bg-sky-600 dark:hover:bg-sky-500"
          >
            <KeyRound className="h-3.5 w-3.5" />
            <span>Update Password</span>
          </button>
        </form>
      </div>
    </div>
  );
}

// ============================================================================
// MODULE 22: USER / ADMIN ROLE MANAGEMENT (RBAC)
// ============================================================================
interface AdminUserDoc {
  _id: string;
  name: string;
  email: string;
  role: 'super_admin' | 'editor' | 'moderator' | 'viewer';
  status: 'active' | 'suspended';
  designation: string;
}

export function AdminUsersModule({
  notify,
  currentAdminId,
}: {
  notify: NotifyFn;
  currentAdminId?: string;
}) {
  const [users, setUsers] = useState<AdminUserDoc[]>([]);
  const [deleteTarget, setDeleteTarget] = useState<AdminUserDoc | null>(null);
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'editor' as AdminUserDoc['role'],
    designation: 'CMS Editor',
  });

  const load = useCallback(() => {
    apiFetch<AdminUserDoc[]>('/admins')
      .then((res) => setUsers(res.data || []))
      .catch((err) => notify('error', err instanceof Error ? err.message : 'Super Admin access required'));
  }, [notify]);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/admins', { method: 'POST', body: JSON.stringify(form) });
      setForm({ name: '', email: '', password: '', role: 'editor', designation: 'CMS Editor' });
      notify('success', 'Admin account created.');
      load();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to create admin.');
    }
  };

  return (
    <div className="space-y-6">
      <ModuleHeader
        title="Admin Users & RBAC Governance"
        description="Provision Super Admin, Editor, Moderator, and Viewer accounts."
      />

      <form onSubmit={handleCreate} className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white">
          <ShieldCheck className="h-4 w-4 text-sky-700 dark:text-sky-400" />
          <span>Create New Admin Account</span>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-5">
          <input
            type="text"
            required
            placeholder="Full Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
          />
          <input
            type="email"
            required
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
          />
          <input
            type="password"
            required
            minLength={8}
            placeholder="Password (min 8)"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
          />
          <select
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value as AdminUserDoc['role'] })}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            <option value="super_admin">Super Admin</option>
            <option value="editor">Editor</option>
            <option value="moderator">Moderator</option>
            <option value="viewer">Viewer</option>
          </select>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-700 dark:bg-sky-600 dark:hover:bg-sky-500"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Create User</span>
          </button>
        </div>
      </form>

      <div className="rounded-xl border border-slate-200 bg-white divide-y divide-slate-200 dark:border-slate-800 dark:bg-slate-900 dark:divide-slate-800">
        {users.map((u) => (
          <div key={u._id} className="flex flex-wrap items-center justify-between gap-4 p-4 text-xs">
            <div>
              <div className="font-semibold text-slate-900 dark:text-white">{u.name}</div>
              <div className="text-slate-500 dark:text-slate-400">
                {u.email} · {u.designation}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={u.role}
                onChange={async (e) => {
                  await apiFetch(`/admins/${u._id}`, {
                    method: 'PATCH',
                    body: JSON.stringify({ role: e.target.value }),
                  });
                  notify('success', 'Role updated.');
                  load();
                }}
                className="rounded border border-slate-300 bg-white px-2 py-1 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                <option value="super_admin">super_admin</option>
                <option value="editor">editor</option>
                <option value="moderator">moderator</option>
                <option value="viewer">viewer</option>
              </select>
              <select
                value={u.status}
                onChange={async (e) => {
                  await apiFetch(`/admins/${u._id}`, {
                    method: 'PATCH',
                    body: JSON.stringify({ status: e.target.value }),
                  });
                  notify('success', 'Account status updated.');
                  load();
                }}
                className="rounded border border-slate-300 bg-white px-2 py-1 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                <option value="active">active</option>
                <option value="suspended">suspended</option>
              </select>
              <button
                type="button"
                disabled={Boolean(currentAdminId && u._id === currentAdminId)}
                title={
                  currentAdminId && u._id === currentAdminId
                    ? 'Cannot delete your active session account'
                    : 'Delete administrator'
                }
                onClick={() => setDeleteTarget(u)}
                className="rounded border border-red-200 p-1 text-red-700 hover:bg-red-50 disabled:opacity-40 disabled:cursor-not-allowed dark:border-red-900/60 dark:text-red-400 dark:hover:bg-red-950/60"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Admin Account"
        message={`Revoke dashboard access and remove "${deleteTarget?.name}" (${deleteTarget?.email})?`}
        onConfirm={async () => {
          if (!deleteTarget) return;
          try {
            await apiFetch(`/admins/${deleteTarget._id}`, { method: 'DELETE' });
            notify('success', 'Admin deleted.');
            setDeleteTarget(null);
            load();
          } catch (err) {
            notify('error', err instanceof Error ? err.message : 'Cannot delete user.');
          }
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

// ============================================================================
// MODULE 23: ACTIVITY LOGS
// ============================================================================
interface ActivityDoc {
  _id: string;
  adminName: string;
  adminEmail: string;
  action: string;
  module: string;
  summary: string;
  ipAddress: string;
  createdAt: string;
}

export function ActivityLogsModule({ notify }: { notify: NotifyFn }) {
  const [logs, setLogs] = useState<ActivityDoc[]>([]);
  const [moduleFilter, setModuleFilter] = useState('All');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const load = useCallback(() => {
    const qs = new URLSearchParams({ page: String(page), limit: '25', module: moduleFilter });
    apiFetch<ActivityDoc[]>(`/activity-logs?${qs.toString()}`)
      .then((res) => {
        setLogs(res.data || []);
        setTotalPages(res.pagination?.totalPages || 1);
      })
      .catch((err) => notify('error', err instanceof Error ? err.message : 'Failed to load logs'));
  }, [page, moduleFilter, notify]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-6">
      <ModuleHeader
        title="Security & Audit Activity Logs"
        description="Chronological audit trail of administrator logins, content mutations, and configuration updates."
        action={
          <select
            value={moduleFilter}
            onChange={(e) => {
              setModuleFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            <option value="All">All Modules</option>
            {[
              'Auth',
              'HeroSlide',
              'About',
              'BusinessDivision',
              'Subsidiary',
              'Product',
              'ContactInquiry',
              'Career',
              'TrackingSettings',
              'SEOSettings',
              'WebsiteSettings',
              'AdminUser',
            ].map((mod) => (
              <option key={mod} value={mod}>
                {mod}
              </option>
            ))}
          </select>
        }
      />

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
            <tr>
              <th className="px-4 py-3 font-semibold">Timestamp</th>
              <th className="px-4 py-3 font-semibold">Admin</th>
              <th className="px-4 py-3 font-semibold">Module / Action</th>
              <th className="px-4 py-3 font-semibold">Summary</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {logs.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-slate-500 dark:text-slate-400">
                  No activity logs found.
                </td>
              </tr>
            ) : (
              logs.map((log) => (
                <tr key={log._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <td className="px-4 py-3 font-mono text-[11px] text-slate-500 whitespace-nowrap dark:text-slate-400">
                    {new Date(log.createdAt).toLocaleString()}
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-semibold text-slate-900 dark:text-white">{log.adminName}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">{log.adminEmail}</div>
                  </td>
                  <td className="px-4 py-3 font-mono text-[11px]">
                    <span className="inline-flex items-center gap-1 text-sky-800 dark:text-sky-300">
                      <Activity className="h-3 w-3" />
                      {log.module} · {log.action}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-700 dark:text-slate-300">{log.summary}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-end gap-2 text-xs">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="rounded border border-slate-300 bg-white px-3 py-1.5 text-slate-700 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            Previous
          </button>
          <span className="font-mono text-slate-600 dark:text-slate-400">
            Page {page} / {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="rounded border border-slate-300 bg-white px-3 py-1.5 text-slate-700 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
