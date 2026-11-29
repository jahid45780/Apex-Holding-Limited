'use client';

import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import {
  ArrowDown,
  ArrowUp,
  Edit3,
  Eye,
  Loader2,
  Plus,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import { apiFetch } from '@/lib/api-client';
import type { DynamicNavLink, DynamicWebsiteSettings } from '@/lib/public-data';
import { ConfirmDialog, MediaField, ModuleHeader } from './AdminUI';

type NotifyFn = (type: 'success' | 'error', text: string) => void;

// ============================================================================
// MODULE 2: HERO SECTION MANAGEMENT
// ============================================================================
interface HeroSlideDoc {
  _id: string;
  title: string;
  subtitle: string;
  description: string;
  backgroundImage: string;
  backgroundPublicId: string;
  mobileImage: string;
  mobilePublicId: string;
  ctaLabel: string;
  ctaHref: string;
  order: number;
  isEnabled: boolean;
  isActive: boolean;
  autoplayEnabled: boolean;
  autoplayIntervalMs: number;
  transitionDurationMs: number;
}

const EMPTY_HERO: Omit<HeroSlideDoc, '_id'> = {
  title: '',
  subtitle: '',
  description: '',
  backgroundImage: '/images/hero-tower.jpg',
  backgroundPublicId: '',
  mobileImage: '',
  mobilePublicId: '',
  ctaLabel: 'Explore Our Businesses',
  ctaHref: '#divisions',
  order: 0,
  isEnabled: true,
  isActive: false,
  autoplayEnabled: true,
  autoplayIntervalMs: 6000,
  transitionDurationMs: 500,
};

export function HeroModule({ notify }: { notify: NotifyFn }) {
  const [slides, setSlides] = useState<HeroSlideDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<HeroSlideDoc, '_id'>>(EMPTY_HERO);
  const [saving, setSaving] = useState(false);
  const [previewSlide, setPreviewSlide] = useState<Omit<HeroSlideDoc, '_id'> | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<HeroSlideDoc | null>(null);

  const loadSlides = useCallback(() => {
    apiFetch<HeroSlideDoc[]>('/hero/admin')
      .then((res) => setSlides(res.data || []))
      .catch((err) => notify('error', err instanceof Error ? err.message : 'Failed to load slides'))
      .finally(() => setLoading(false));
  }, [notify]);

  useEffect(() => {
    let active = true;
    apiFetch<HeroSlideDoc[]>('/hero/admin')
      .then((res) => {
        if (active) setSlides(res.data || []);
      })
      .catch((err) => {
        if (active) notify('error', err instanceof Error ? err.message : 'Failed to load slides');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [notify]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId && editingId !== 'new') {
        await apiFetch(`/hero/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(form),
        });
        notify('success', 'Hero slide updated.');
      } else {
        await apiFetch('/hero', {
          method: 'POST',
          body: JSON.stringify(form),
        });
        notify('success', 'New hero slide created.');
      }
      setEditingId(null);
      setForm(EMPTY_HERO);
      loadSlides();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to save hero slide.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await apiFetch(`/hero/${deleteTarget._id}`, { method: 'DELETE' });
      notify('success', 'Hero slide deleted.');
      setDeleteTarget(null);
      loadSlides();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  return (
    <div className="space-y-6">
      <ModuleHeader
        title="Hero Section Carousel Management"
        description="Manage full-screen hero slides, desktop/mobile imagery, CTA destinations, autoplay timing, and live preview."
        action={
          <button
            type="button"
            onClick={() => {
              setEditingId('new');
              setForm({ ...EMPTY_HERO, order: slides.length });
            }}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-1.5 text-xs font-semibold text-white hover:bg-sky-700 dark:bg-sky-600 dark:hover:bg-sky-500"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Hero Slide</span>
          </button>
        }
      />

      {editingId && (
        <form
          onSubmit={handleSave}
          className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
            <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
              {editingId === 'new' ? 'Create New Hero Slide' : 'Edit Hero Slide'}
            </h3>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPreviewSlide(form)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Eye className="h-3.5 w-3.5" />
                <span>Preview</span>
              </button>
              <button
                type="button"
                onClick={() => setEditingId(null)}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Headline Title *</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-sky-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Subtitle</label>
              <input
                type="text"
                value={form.subtitle}
                onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-sky-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Description</label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-sky-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <MediaField
              label="Desktop Background Image *"
              value={form.backgroundImage}
              folder="hero"
              onChange={(url, publicId) =>
                setForm({
                  ...form,
                  backgroundImage: url,
                  backgroundPublicId: url ? (publicId ?? form.backgroundPublicId) : '',
                })
              }
            />
            <MediaField
              label="Optional Mobile-Specific Image"
              value={form.mobileImage}
              folder="hero"
              onChange={(url, publicId) =>
                setForm({
                  ...form,
                  mobileImage: url,
                  mobilePublicId: url ? (publicId ?? form.mobilePublicId) : '',
                })
              }
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">CTA Button Label</label>
              <input
                type="text"
                value={form.ctaLabel}
                onChange={(e) => setForm({ ...form, ctaLabel: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">CTA Destination</label>
              <input
                type="text"
                value={form.ctaHref}
                onChange={(e) => setForm({ ...form, ctaHref: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Order</label>
              <input
                type="number"
                min={0}
                value={form.order}
                onChange={(e) => setForm({ ...form, order: Number(e.target.value) })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-mono text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Autoplay (ms)</label>
              <input
                type="number"
                min={2000}
                max={30000}
                step={500}
                value={form.autoplayIntervalMs}
                onChange={(e) => setForm({ ...form, autoplayIntervalMs: Number(e.target.value) })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-mono text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4 items-center pt-1">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Transition (ms)</label>
              <input
                type="number"
                min={150}
                max={3000}
                step={50}
                value={form.transitionDurationMs}
                onChange={(e) => setForm({ ...form, transitionDurationMs: Number(e.target.value) })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-mono text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
            <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 pt-4">
              <input
                type="checkbox"
                checked={form.isEnabled}
                onChange={(e) => setForm({ ...form, isEnabled: e.target.checked })}
              />
              <span>Enabled on Carousel</span>
            </label>
            <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 pt-4">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              />
              <span>Set as Initial Active Slide</span>
            </label>
            <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 pt-4">
              <input
                type="checkbox"
                checked={form.autoplayEnabled}
                onChange={(e) => setForm({ ...form, autoplayEnabled: e.target.checked })}
              />
              <span>Enable Autoplay</span>
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEditingId(null)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-lg bg-sky-700 px-5 py-2 text-xs font-semibold text-white hover:bg-sky-800 disabled:opacity-60 dark:bg-sky-600 dark:hover:bg-sky-500"
            >
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
              <span>Save Hero Slide</span>
            </button>
          </div>
        </form>
      )}

      {/* Slides List */}
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden dark:border-slate-800 dark:bg-slate-900">
        {loading ? (
          <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">Loading slides...</div>
        ) : slides.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">No hero slides found.</div>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {slides.map((s) => (
              <div
                key={s._id}
                className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div className="relative h-16 w-28 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-800">
                    <Image
                      src={s.backgroundImage}
                      alt={s.title}
                      fill
                      referrerPolicy="no-referrer"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-mono font-semibold text-slate-500 dark:text-slate-400">#{s.order}</span>
                      <span className="font-semibold text-slate-900 truncate dark:text-white">{s.title}</span>
                      {s.isActive && (
                        <span className="border border-sky-200 bg-sky-50 px-2 py-0.5 text-[10px] font-semibold text-sky-800 dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-300">
                          Default Slide
                        </span>
                      )}
                      {!s.isEnabled && (
                        <span className="border border-slate-200 bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
                          Disabled
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500 truncate dark:text-slate-400">{s.subtitle}</p>
                    <p className="mt-0.5 font-mono text-[11px] text-slate-400 dark:text-slate-500">
                      CTA: {s.ctaLabel} → {s.ctaHref}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setPreviewSlide(s)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>Preview</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(s._id);
                      setForm({
                        title: s.title,
                        subtitle: s.subtitle || '',
                        description: s.description || '',
                        backgroundImage: s.backgroundImage,
                        backgroundPublicId: s.backgroundPublicId || '',
                        mobileImage: s.mobileImage || '',
                        mobilePublicId: s.mobilePublicId || '',
                        ctaLabel: s.ctaLabel || 'Explore Our Businesses',
                        ctaHref: s.ctaHref || '#divisions',
                        order: s.order ?? 0,
                        isEnabled: s.isEnabled ?? true,
                        isActive: s.isActive ?? false,
                        autoplayEnabled: s.autoplayEnabled ?? true,
                        autoplayIntervalMs: s.autoplayIntervalMs ?? 6000,
                        transitionDurationMs: s.transitionDurationMs ?? 500,
                      });
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(s)}
                    aria-label={`Delete ${s.title}`}
                    className="inline-flex items-center rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 dark:border-red-900/60 dark:text-red-400 dark:hover:bg-red-950/60"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Live Hero Preview Modal */}
      {previewSlide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4">
          <div className="relative w-full max-w-4xl overflow-hidden rounded-xl border border-slate-700 bg-slate-900">
            <button
              type="button"
              onClick={() => setPreviewSlide(null)}
              className="absolute right-4 top-4 z-20 rounded-full bg-white/90 p-2 text-slate-900 hover:bg-white"
            >
              <X className="h-4 w-4" />
            </button>
            <div className="relative flex h-[440px] items-center justify-center">
              <Image
                src={previewSlide.backgroundImage || '/images/hero-tower.jpg'}
                alt={previewSlide.title}
                fill
                referrerPolicy="no-referrer"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-slate-950/35" />
              <div className="relative z-10 px-6 text-center text-white">
                <h2 className="font-display text-3xl font-bold sm:text-5xl">
                  {previewSlide.title}
                </h2>
                {previewSlide.subtitle && (
                  <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-100">
                    {previewSlide.subtitle}
                  </p>
                )}
                {previewSlide.ctaLabel && (
                  <span className="mt-5 inline-flex rounded-lg bg-sky-600 px-5 py-2.5 text-xs font-semibold text-white">
                    {previewSlide.ctaLabel}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Hero Slide"
        message={`Remove "${deleteTarget?.title}" from the hero carousel?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

// ============================================================================
// MODULE 3: NAVBAR MANAGEMENT
// ============================================================================
export function NavbarModule({ notify }: { notify: NotifyFn }) {
  const [settings, setSettings] = useState<DynamicWebsiteSettings | null>(null);
  const [links, setLinks] = useState<DynamicNavLink[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiFetch<DynamicWebsiteSettings>('/settings/admin')
      .then((res) => {
        if (res.data) {
          setSettings(res.data);
          setLinks((res.data.navbarLinks || []).sort((a, b) => a.order - b.order));
        }
      })
      .catch((err) => notify('error', err instanceof Error ? err.message : 'Failed to load navbar'))
      .finally(() => setLoading(false));
  }, [notify]);

  const moveLink = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= links.length) return;
    const copy = [...links];
    const [removed] = copy.splice(idx, 1);
    copy.splice(target, 0, removed);
    setLinks(copy.map((l, i) => ({ ...l, order: i })));
  };

  const addLink = () => {
    setLinks([
      ...links,
      {
        id: `nav-${Date.now()}`,
        label: 'New Link',
        href: '/',
        order: links.length,
        isEnabled: true,
        openInNewTab: false,
      },
    ]);
  };

  const saveNavbar = async () => {
    setSaving(true);
    try {
      await apiFetch('/settings', {
        method: 'PUT',
        body: JSON.stringify({
          ...(settings || {}),
          navbarLinks: links.map((l, i) => ({ ...l, order: i })),
        }),
      });
      notify('success', 'Navbar navigation updated.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to save navbar.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <ModuleHeader
        title="Navbar Navigation Management"
        description="Configure menu labels, routes, visibility, ordering, and external link behavior."
        action={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={addLink}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Link</span>
            </button>
            <button
              type="button"
              onClick={saveNavbar}
              disabled={saving}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-sky-700 px-4 py-1.5 text-xs font-semibold text-white hover:bg-sky-800 disabled:opacity-60 dark:bg-sky-600 dark:hover:bg-sky-500"
            >
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
              <span>Save Navigation</span>
            </button>
          </div>
        }
      />

      <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3 dark:border-slate-800 dark:bg-slate-900">
        {loading ? (
          <div className="py-8 text-center text-xs text-slate-500 dark:text-slate-400">Loading navbar config...</div>
        ) : (
          links.map((link, idx) => (
            <div
              key={link.id}
              className="grid grid-cols-1 gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950 sm:grid-cols-12 sm:items-center"
            >
              <div className="sm:col-span-3">
                <label className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Label</label>
                <input
                  type="text"
                  value={link.label}
                  onChange={(e) => {
                    const next = [...links];
                    next[idx] = { ...link, label: e.target.value };
                    setLinks(next);
                  }}
                  className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>
              <div className="sm:col-span-4">
                <label className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Route / URL</label>
                <input
                  type="text"
                  value={link.href}
                  onChange={(e) => {
                    const next = [...links];
                    next[idx] = { ...link, href: e.target.value };
                    setLinks(next);
                  }}
                  className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>
              <div className="flex items-center gap-4 sm:col-span-3 pt-4 sm:pt-0">
                <label className="flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={link.isEnabled}
                    onChange={(e) => {
                      const next = [...links];
                      next[idx] = { ...link, isEnabled: e.target.checked };
                      setLinks(next);
                    }}
                  />
                  <span>Visible</span>
                </label>
                <label className="flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={Boolean(link.openInNewTab)}
                    onChange={(e) => {
                      const next = [...links];
                      next[idx] = { ...link, openInNewTab: e.target.checked };
                      setLinks(next);
                    }}
                  />
                  <span>New Tab</span>
                </label>
              </div>
              <div className="flex items-center justify-end gap-1 sm:col-span-2">
                <button
                  type="button"
                  onClick={() => moveLink(idx, -1)}
                  disabled={idx === 0}
                  aria-label="Move up"
                  className="rounded border border-slate-200 bg-white p-1.5 text-slate-600 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => moveLink(idx, 1)}
                  disabled={idx === links.length - 1}
                  aria-label="Move down"
                  className="rounded border border-slate-200 bg-white p-1.5 text-slate-600 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setLinks(links.filter((_, i) => i !== idx))}
                  aria-label="Remove link"
                  className="rounded border border-red-200 bg-white p-1.5 text-red-700 hover:bg-red-50 dark:border-red-900/60 dark:bg-slate-900 dark:text-red-400 dark:hover:bg-red-950/60"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// ============================================================================
// MODULE 4: ABOUT PAGE MANAGEMENT
// ============================================================================
interface AboutFormState {
  heroTitle: string;
  heroSubtitle: string;
  heroImage: string;
  introduction: string;
  history: string;
  overview: string;
  mission: string;
  vision: string;
  isPublished: boolean;
  coreValues: { title: string; description: string; order: number; isPublished: boolean }[];
  statistics: { value: string; label: string; context: string; order: number; isPublished: boolean }[];
  timeline: { year: string; title: string; description: string; order: number; isPublished: boolean }[];
  achievements: { title: string; year: string; description: string; order: number; isPublished: boolean }[];
  corporateImages: { title: string; url: string; caption: string; order: number; isPublished: boolean }[];
}

export function AboutModule({ notify }: { notify: NotifyFn }) {
  const [form, setForm] = useState<AboutFormState | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiFetch<AboutFormState | null>('/about/admin')
      .then((res) => {
        setForm(
          res.data || {
            heroTitle: 'Apex Holdings Limited',
            heroSubtitle: '',
            heroImage: '/images/hero-tower.jpg',
            introduction: '',
            history: '',
            overview: '',
            mission: '',
            vision: '',
            isPublished: true,
            coreValues: [],
            statistics: [],
            timeline: [],
            achievements: [],
            corporateImages: [],
          }
        );
      })
      .catch((err) => notify('error', err instanceof Error ? err.message : 'Failed to load About'))
      .finally(() => setLoading(false));
  }, [notify]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    try {
      await apiFetch('/about', {
        method: 'PUT',
        body: JSON.stringify(form),
      });
      notify('success', 'About page content saved to MongoDB.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to save About page.');
    } finally {
      setSaving(false);
    }
  };

  if (loading || !form) {
    return <div className="py-12 text-center text-xs text-slate-500 dark:text-slate-400">Loading About editor...</div>;
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <ModuleHeader
        title="About Page Content Management"
        description="Edit corporate profile, mission/vision, key statistics, timeline milestones, values, achievements, and facility gallery."
        action={
          <button
            type="submit"
            disabled={saving}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-sky-700 px-5 py-1.5 text-xs font-semibold text-white hover:bg-sky-800 disabled:opacity-60 dark:bg-sky-600 dark:hover:bg-sky-500"
          >
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            <span>Publish Changes</span>
          </button>
        }
      />

      <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">Hero &amp; Narrative</h3>
          <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={form.isPublished}
              onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
            />
            <span>Published</span>
          </label>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Hero Title</label>
            <input
              type="text"
              value={form.heroTitle}
              onChange={(e) => setForm({ ...form, heroTitle: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Hero Subtitle</label>
            <input
              type="text"
              value={form.heroSubtitle}
              onChange={(e) => setForm({ ...form, heroSubtitle: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>
        </div>

        <MediaField
          label="About Hero Image"
          value={form.heroImage}
          folder="about"
          onChange={(url) => setForm({ ...form, heroImage: url })}
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Company Introduction</label>
            <textarea
              rows={3}
              value={form.introduction}
              onChange={(e) => setForm({ ...form, introduction: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Company History</label>
            <textarea
              rows={3}
              value={form.history}
              onChange={(e) => setForm({ ...form, history: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Corporate Overview</label>
          <textarea
            rows={2}
            value={form.overview}
            onChange={(e) => setForm({ ...form, overview: e.target.value })}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Mission</label>
            <textarea
              rows={3}
              value={form.mission}
              onChange={(e) => setForm({ ...form, mission: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Vision</label>
            <textarea
              rows={3}
              value={form.vision}
              onChange={(e) => setForm({ ...form, vision: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>
        </div>
      </div>

      {/* Statistics */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-3 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">Company Statistics</h3>
          <button
            type="button"
            onClick={() =>
              setForm({
                ...form,
                statistics: [
                  ...form.statistics,
                  { value: '100%', label: 'New Metric', context: '', order: form.statistics.length, isPublished: true },
                ],
              })
            }
            className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 dark:text-sky-400"
          >
            <Plus className="h-3.5 w-3.5" /> Add Statistic
          </button>
        </div>
        {form.statistics.map((stat, idx) => (
          <div key={idx} className="grid grid-cols-1 gap-2 sm:grid-cols-12 items-center rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
            <input
              type="text"
              placeholder="Value"
              value={stat.value}
              onChange={(e) => {
                const next = [...form.statistics];
                next[idx] = { ...stat, value: e.target.value };
                setForm({ ...form, statistics: next });
              }}
              className="sm:col-span-2 rounded border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
            <input
              type="text"
              placeholder="Label"
              value={stat.label}
              onChange={(e) => {
                const next = [...form.statistics];
                next[idx] = { ...stat, label: e.target.value };
                setForm({ ...form, statistics: next });
              }}
              className="sm:col-span-3 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
            <input
              type="text"
              placeholder="Context"
              value={stat.context}
              onChange={(e) => {
                const next = [...form.statistics];
                next[idx] = { ...stat, context: e.target.value };
                setForm({ ...form, statistics: next });
              }}
              className="sm:col-span-5 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
            <label className="sm:col-span-1 flex items-center gap-1 text-xs text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={stat.isPublished}
                onChange={(e) => {
                  const next = [...form.statistics];
                  next[idx] = { ...stat, isPublished: e.target.checked };
                  setForm({ ...form, statistics: next });
                }}
              />
              <span>Pub</span>
            </label>
            <button
              type="button"
              onClick={() =>
                setForm({ ...form, statistics: form.statistics.filter((_, i) => i !== idx) })
              }
              className="sm:col-span-1 text-red-700 dark:text-red-400 justify-self-end"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>

      {/* Core Values */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-3 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">Core Values</h3>
          <button
            type="button"
            onClick={() =>
              setForm({
                ...form,
                coreValues: [
                  ...form.coreValues,
                  { title: '', description: '', order: form.coreValues.length, isPublished: true },
                ],
              })
            }
            className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 dark:text-sky-400"
          >
            <Plus className="h-3.5 w-3.5" /> Add Value
          </button>
        </div>
        {form.coreValues.map((val, idx) => (
          <div key={idx} className="grid grid-cols-1 gap-2 sm:grid-cols-12 items-center rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
            <input
              type="text"
              placeholder="Value Title"
              value={val.title}
              onChange={(e) => {
                const next = [...form.coreValues];
                next[idx] = { ...val, title: e.target.value };
                setForm({ ...form, coreValues: next });
              }}
              className="sm:col-span-4 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
            <input
              type="text"
              placeholder="Description"
              value={val.description}
              onChange={(e) => {
                const next = [...form.coreValues];
                next[idx] = { ...val, description: e.target.value };
                setForm({ ...form, coreValues: next });
              }}
              className="sm:col-span-7 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
            <button
              type="button"
              onClick={() =>
                setForm({ ...form, coreValues: form.coreValues.filter((_, i) => i !== idx) })
              }
              className="sm:col-span-1 text-red-700 dark:text-red-400 justify-self-end"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>

      {/* Timeline & Achievements */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-3 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">Company Timeline</h3>
            <button
              type="button"
              onClick={() =>
                setForm({
                  ...form,
                  timeline: [
                    ...form.timeline,
                    { year: '', title: '', description: '', order: form.timeline.length, isPublished: true },
                  ],
                })
              }
              className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 dark:text-sky-400"
            >
              <Plus className="h-3.5 w-3.5" /> Add Milestone
            </button>
          </div>
          {form.timeline.map((item, idx) => (
            <div key={idx} className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Year"
                  value={item.year}
                  onChange={(e) => {
                    const next = [...form.timeline];
                    next[idx] = { ...item, year: e.target.value };
                    setForm({ ...form, timeline: next });
                  }}
                  className="w-28 rounded border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
                <input
                  type="text"
                  placeholder="Milestone Title"
                  value={item.title}
                  onChange={(e) => {
                    const next = [...form.timeline];
                    next[idx] = { ...item, title: e.target.value };
                    setForm({ ...form, timeline: next });
                  }}
                  className="flex-1 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
                <button
                  type="button"
                  onClick={() =>
                    setForm({ ...form, timeline: form.timeline.filter((_, i) => i !== idx) })
                  }
                  className="text-red-700 dark:text-red-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <input
                type="text"
                placeholder="Description"
                value={item.description}
                onChange={(e) => {
                  const next = [...form.timeline];
                  next[idx] = { ...item, description: e.target.value };
                  setForm({ ...form, timeline: next });
                }}
                className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>
          ))}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-3 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">Achievements</h3>
            <button
              type="button"
              onClick={() =>
                setForm({
                  ...form,
                  achievements: [
                    ...form.achievements,
                    { title: '', year: '', description: '', order: form.achievements.length, isPublished: true },
                  ],
                })
              }
              className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 dark:text-sky-400"
            >
              <Plus className="h-3.5 w-3.5" /> Add Achievement
            </button>
          </div>
          {form.achievements.map((item, idx) => (
            <div key={idx} className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Title"
                  value={item.title}
                  onChange={(e) => {
                    const next = [...form.achievements];
                    next[idx] = { ...item, title: e.target.value };
                    setForm({ ...form, achievements: next });
                  }}
                  className="flex-1 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
                <input
                  type="text"
                  placeholder="Year"
                  value={item.year}
                  onChange={(e) => {
                    const next = [...form.achievements];
                    next[idx] = { ...item, year: e.target.value };
                    setForm({ ...form, achievements: next });
                  }}
                  className="w-24 rounded border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
                <button
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      achievements: form.achievements.filter((_, i) => i !== idx),
                    })
                  }
                  className="text-red-700 dark:text-red-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <input
                type="text"
                placeholder="Description"
                value={item.description}
                onChange={(e) => {
                  const next = [...form.achievements];
                  next[idx] = { ...item, description: e.target.value };
                  setForm({ ...form, achievements: next });
                }}
                className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Corporate Images Gallery */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-3 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">Corporate &amp; Facility Images</h3>
          <button
            type="button"
            onClick={() =>
              setForm({
                ...form,
                corporateImages: [
                  ...form.corporateImages,
                  {
                    title: '',
                    url: '/images/hero-tower.jpg',
                    caption: '',
                    order: form.corporateImages.length,
                    isPublished: true,
                  },
                ],
              })
            }
            className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 dark:text-sky-400"
          >
            <Plus className="h-3.5 w-3.5" /> Add Facility Image
          </button>
        </div>
        {form.corporateImages.map((img, idx) => (
          <div key={idx} className="space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-12 items-center">
              <input
                type="text"
                placeholder="Image Title (e.g., Knit Complex)"
                value={img.title}
                onChange={(e) => {
                  const next = [...form.corporateImages];
                  next[idx] = { ...img, title: e.target.value };
                  setForm({ ...form, corporateImages: next });
                }}
                className="sm:col-span-5 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
              <input
                type="text"
                placeholder="Caption"
                value={img.caption}
                onChange={(e) => {
                  const next = [...form.corporateImages];
                  next[idx] = { ...img, caption: e.target.value };
                  setForm({ ...form, corporateImages: next });
                }}
                className="sm:col-span-6 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
              <button
                type="button"
                onClick={() =>
                  setForm({
                    ...form,
                    corporateImages: form.corporateImages.filter((_, i) => i !== idx),
                  })
                }
                aria-label="Remove corporate image"
                className="sm:col-span-1 text-red-700 dark:text-red-400 justify-self-end"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
            <MediaField
              label="Facility Image URL / Upload"
              value={img.url}
              folder="about"
              onChange={(url) => {
                const next = [...form.corporateImages];
                next[idx] = { ...img, url };
                setForm({ ...form, corporateImages: next });
              }}
            />
          </div>
        ))}
      </div>
    </form>
  );
}
