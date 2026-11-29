'use client';

import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import { Edit3, Loader2, Plus, Save, Search, Trash2, X } from 'lucide-react';
import { apiFetch } from '@/lib/api-client';
import { ConfirmDialog, MediaField, ModuleHeader } from './AdminUI';

type NotifyFn = (type: 'success' | 'error', text: string) => void;

// ============================================================================
// MODULE 5: BUSINESS DIVISIONS MANAGEMENT
// ============================================================================
interface DivisionDoc {
  _id: string;
  name: string;
  slug: string;
  indexLabel: string;
  shortTitle: string;
  tagline: string;
  summary: string;
  description: string;
  markets: string;
  coverImage: string;
  coverPublicId: string;
  isFeatured: boolean;
  order: number;
  isPublished: boolean;
}

const EMPTY_DIVISION: Omit<DivisionDoc, '_id'> = {
  name: '',
  slug: '',
  indexLabel: '05.',
  shortTitle: '',
  tagline: '',
  summary: '',
  description: '',
  markets: '',
  coverImage: '/images/division-textiles.jpg',
  coverPublicId: '',
  isFeatured: false,
  order: 0,
  isPublished: true,
};

export function DivisionsModule({ notify }: { notify: NotifyFn }) {
  const [items, setItems] = useState<DivisionDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<DivisionDoc, '_id'>>(EMPTY_DIVISION);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<DivisionDoc | null>(null);

  const load = useCallback(() => {
    apiFetch<DivisionDoc[]>('/divisions/admin')
      .then((res) => setItems(res.data || []))
      .catch((err) => notify('error', err instanceof Error ? err.message : 'Load failed'))
      .finally(() => setLoading(false));
  }, [notify]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId && editingId !== 'new') {
        await apiFetch(`/divisions/${editingId}`, { method: 'PUT', body: JSON.stringify(form) });
        notify('success', 'Business division updated.');
      } else {
        await apiFetch('/divisions', { method: 'POST', body: JSON.stringify(form) });
        notify('success', 'Business division created.');
      }
      setEditingId(null);
      setForm(EMPTY_DIVISION);
      load();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await apiFetch(`/divisions/${deleteTarget._id}`, { method: 'DELETE' });
      notify('success', 'Division deleted.');
      setDeleteTarget(null);
      load();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  return (
    <div className="space-y-6">
      <ModuleHeader
        title="Business Divisions Management"
        description="Create, order, publish, and feature Apex Holdings corporate operating divisions."
        action={
          <button
            type="button"
            onClick={() => {
              setEditingId('new');
              setForm({
                ...EMPTY_DIVISION,
                indexLabel: `0${items.length + 1}.`,
                order: items.length,
              });
            }}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-1.5 text-xs font-semibold text-white hover:bg-sky-700 dark:bg-sky-600 dark:hover:bg-sky-500"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Division</span>
          </button>
        }
      />

      {editingId && (
        <form onSubmit={handleSave} className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
            <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
              {editingId === 'new' ? 'New Business Division' : 'Edit Business Division'}
            </h3>
            <button type="button" onClick={() => setEditingId(null)}>
              <X className="h-4 w-4 text-slate-500 dark:text-slate-400" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Division Name *</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Short Tab Title *</label>
              <input
                type="text"
                required
                value={form.shortTitle}
                onChange={(e) => setForm({ ...form, shortTitle: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Index Label</label>
              <input
                type="text"
                value={form.indexLabel}
                onChange={(e) => setForm({ ...form, indexLabel: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">URL Slug (optional)</label>
              <input
                type="text"
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                placeholder="auto-generated-from-name"
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Target Export Markets</label>
              <input
                type="text"
                value={form.markets}
                onChange={(e) => setForm({ ...form, markets: e.target.value })}
                placeholder="European Union · North America · Global Retail"
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Tagline</label>
            <input
              type="text"
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Executive Summary *</label>
            <textarea
              rows={2}
              required
              value={form.summary}
              onChange={(e) => setForm({ ...form, summary: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Full Description</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <MediaField
            label="Cover Image"
            value={form.coverImage}
            folder="divisions"
            onChange={(url, publicId) =>
              setForm({ ...form, coverImage: url, coverPublicId: publicId ?? form.coverPublicId })
            }
          />

          <div className="flex flex-wrap items-center gap-6">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Display Order</label>
              <input
                type="number"
                min={0}
                value={form.order}
                onChange={(e) => setForm({ ...form, order: Number(e.target.value) })}
                className="mt-1 w-24 rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
            <label className="flex items-center gap-2 text-xs font-medium text-slate-700 pt-4 dark:text-slate-300">
              <input
                type="checkbox"
                checked={form.isFeatured}
                onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
              />
              <span>Featured Division</span>
            </label>
            <label className="flex items-center gap-2 text-xs font-medium text-slate-700 pt-4 dark:text-slate-300">
              <input
                type="checkbox"
                checked={form.isPublished}
                onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
              />
              <span>Published</span>
            </label>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditingId(null)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-lg bg-sky-700 px-5 py-2 text-xs font-semibold text-white hover:bg-sky-800 dark:bg-sky-600 dark:hover:bg-sky-500"
            >
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
              <span>Save Division</span>
            </button>
          </div>
        </form>
      )}

      <div className="rounded-xl border border-slate-200 bg-white divide-y divide-slate-200 dark:border-slate-800 dark:bg-slate-900 dark:divide-slate-800">
        {loading ? (
          <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">Loading divisions...</div>
        ) : (
          items.map((item) => (
            <div
              key={item._id}
              className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-center gap-4 min-w-0">
                <div className="relative h-14 w-24 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-950">
                  <Image
                    src={item.coverImage || '/images/division-textiles.jpg'}
                    alt={item.name}
                    fill
                    referrerPolicy="no-referrer"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-mono font-semibold text-sky-700 dark:text-sky-400">{item.indexLabel}</span>
                    <span className="font-semibold text-slate-900 dark:text-white">{item.name}</span>
                    {!item.isPublished && (
                      <span className="border border-slate-200 bg-slate-100 px-2 py-0.5 text-[10px] text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        Draft
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500 truncate dark:text-slate-400">{item.tagline}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(item._id);
                    setForm({
                      name: item.name,
                      slug: item.slug,
                      indexLabel: item.indexLabel,
                      shortTitle: item.shortTitle,
                      tagline: item.tagline,
                      summary: item.summary,
                      description: item.description || '',
                      markets: item.markets || '',
                      coverImage: item.coverImage || '/images/division-textiles.jpg',
                      coverPublicId: item.coverPublicId || '',
                      isFeatured: item.isFeatured ?? false,
                      order: item.order ?? 0,
                      isPublished: item.isPublished ?? true,
                    });
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(item)}
                  className="inline-flex items-center rounded-lg border border-red-200 px-2.5 py-1.5 text-xs text-red-700 hover:bg-red-50 dark:border-red-900/60 dark:text-red-400 dark:hover:bg-red-950/60"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Business Division"
        message={`Delete "${deleteTarget?.name}"? Ensure linked subsidiaries and products are reassigned.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

// ============================================================================
// MODULE 6: SUBSIDIARIES MANAGEMENT
// ============================================================================
interface SubsidiaryDoc {
  _id: string;
  divisionId: string | { _id: string; name: string };
  name: string;
  slug: string;
  established: string;
  focus: string;
  description: string;
  websiteUrl: string;
  factoryInfo: string;
  productionCapacity: string;
  certifications: string[];
  capabilities: string[];
  isPublicListed: boolean;
  order: number;
  isPublished: boolean;
}

export function SubsidiariesModule({ notify }: { notify: NotifyFn }) {
  const [items, setItems] = useState<SubsidiaryDoc[]>([]);
  const [divisions, setDivisions] = useState<DivisionDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<SubsidiaryDoc | null>(null);

  const [form, setForm] = useState({
    divisionId: '',
    name: '',
    established: '',
    focus: '',
    description: '',
    websiteUrl: '',
    factoryInfo: '',
    productionCapacity: '',
    certificationsText: '',
    capabilitiesText: '',
    isPublicListed: false,
    order: 0,
    isPublished: true,
  });

  const load = useCallback(() => {
    Promise.all([
      apiFetch<SubsidiaryDoc[]>('/subsidiaries/admin'),
      apiFetch<DivisionDoc[]>('/divisions/admin'),
    ])
      .then(([subRes, divRes]) => {
        setItems(subRes.data || []);
        setDivisions(divRes.data || []);
      })
      .catch((err) => notify('error', err instanceof Error ? err.message : 'Load failed'))
      .finally(() => setLoading(false));
  }, [notify]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        divisionId: form.divisionId,
        name: form.name,
        established: form.established,
        focus: form.focus,
        description: form.description,
        websiteUrl: form.websiteUrl,
        factoryInfo: form.factoryInfo,
        productionCapacity: form.productionCapacity,
        certifications: form.certificationsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        capabilities: form.capabilitiesText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        isPublicListed: form.isPublicListed,
        order: form.order,
        isPublished: form.isPublished,
      };
      if (editingId && editingId !== 'new') {
        await apiFetch(`/subsidiaries/${editingId}`, { method: 'PUT', body: JSON.stringify(payload) });
        notify('success', 'Subsidiary updated.');
      } else {
        await apiFetch('/subsidiaries', { method: 'POST', body: JSON.stringify(payload) });
        notify('success', 'Subsidiary created.');
      }
      setEditingId(null);
      load();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await apiFetch(`/subsidiaries/${deleteTarget._id}`, { method: 'DELETE' });
      notify('success', 'Subsidiary deleted.');
      setDeleteTarget(null);
      load();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  return (
    <div className="space-y-6">
      <ModuleHeader
        title="Subsidiaries Management"
        description="Manage operating companies under each business division, factory metrics, capacities, and websites."
        action={
          <button
            type="button"
            onClick={() => {
              setEditingId('new');
              setForm({
                divisionId: divisions[0]?._id || '',
                name: '',
                established: '',
                focus: '',
                description: '',
                websiteUrl: '',
                factoryInfo: '',
                productionCapacity: '',
                certificationsText: '',
                capabilitiesText: '',
                isPublicListed: false,
                order: items.length,
                isPublished: true,
              });
            }}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-1.5 text-xs font-semibold text-white hover:bg-sky-700 dark:bg-sky-600 dark:hover:bg-sky-500"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Subsidiary</span>
          </button>
        }
      />

      {editingId && (
        <form onSubmit={handleSave} className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
            <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
              {editingId === 'new' ? 'New Subsidiary Company' : 'Edit Subsidiary Company'}
            </h3>
            <button type="button" onClick={() => setEditingId(null)}>
              <X className="h-4 w-4 text-slate-500 dark:text-slate-400" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Parent Division *</label>
              <select
                required
                value={form.divisionId}
                onChange={(e) => setForm({ ...form, divisionId: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                <option value="">Select Division</option>
                {divisions.map((d) => (
                  <option key={d._id} value={d._id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Company Name *</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Primary Focus *</label>
              <input
                type="text"
                required
                value={form.focus}
                onChange={(e) => setForm({ ...form, focus: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Established Year/Note</label>
              <input
                type="text"
                value={form.established}
                onChange={(e) => setForm({ ...form, established: e.target.value })}
                placeholder="e.g., Inc. 1979"
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Official Website URL</label>
              <input
                type="url"
                value={form.websiteUrl}
                onChange={(e) => setForm({ ...form, websiteUrl: e.target.value })}
                placeholder="https://..."
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Certifications (comma-separated)</label>
              <input
                type="text"
                value={form.certificationsText}
                onChange={(e) => setForm({ ...form, certificationsText: e.target.value })}
                placeholder="GOTS, BSCI, OEKO-TEX"
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Factory Infrastructure Info</label>
              <input
                type="text"
                value={form.factoryInfo}
                onChange={(e) => setForm({ ...form, factoryInfo: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Production Capacity</label>
              <input
                type="text"
                value={form.productionCapacity}
                onChange={(e) => setForm({ ...form, productionCapacity: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Description *</label>
              <textarea
                rows={3}
                required
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Core Capabilities (one per line)</label>
              <textarea
                rows={3}
                value={form.capabilitiesText}
                onChange={(e) => setForm({ ...form, capabilitiesText: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Order</label>
              <input
                type="number"
                min={0}
                value={form.order}
                onChange={(e) => setForm({ ...form, order: Number(e.target.value) })}
                className="mt-1 w-24 rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
            <label className="flex items-center gap-2 text-xs font-medium text-slate-700 pt-4 dark:text-slate-300">
              <input
                type="checkbox"
                checked={form.isPublicListed}
                onChange={(e) => setForm({ ...form, isPublicListed: e.target.checked })}
              />
              <span>Public Listed Entity</span>
            </label>
            <label className="flex items-center gap-2 text-xs font-medium text-slate-700 pt-4 dark:text-slate-300">
              <input
                type="checkbox"
                checked={form.isPublished}
                onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
              />
              <span>Published</span>
            </label>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditingId(null)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-lg bg-sky-700 px-5 py-2 text-xs font-semibold text-white hover:bg-sky-800 dark:bg-sky-600 dark:hover:bg-sky-500"
            >
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
              <span>Save Subsidiary</span>
            </button>
          </div>
        </form>
      )}

      <div className="rounded-xl border border-slate-200 bg-white divide-y divide-slate-200 dark:border-slate-800 dark:bg-slate-900 dark:divide-slate-800">
        {loading ? (
          <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">Loading subsidiaries...</div>
        ) : (
          items.map((item) => {
            const divName =
              typeof item.divisionId === 'object' ? item.divisionId?.name : 'Division';
            return (
              <div
                key={item._id}
                className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-semibold text-slate-900 dark:text-white">{item.name}</span>
                    {item.isPublicListed && (
                      <span className="border border-sky-200 bg-sky-50 px-2 py-0.5 text-[10px] font-semibold text-sky-800 dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-300">
                        Public Listed
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    {divName} · {item.focus}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(item._id);
                      setForm({
                        divisionId:
                          typeof item.divisionId === 'object'
                            ? item.divisionId?._id || ''
                            : item.divisionId,
                        name: item.name,
                        established: item.established || '',
                        focus: item.focus,
                        description: item.description,
                        websiteUrl: item.websiteUrl || '',
                        factoryInfo: item.factoryInfo || '',
                        productionCapacity: item.productionCapacity || '',
                        certificationsText: (item.certifications || []).join(', '),
                        capabilitiesText: (item.capabilities || []).join('\n'),
                        isPublicListed: item.isPublicListed ?? false,
                        order: item.order ?? 0,
                        isPublished: item.isPublished ?? true,
                      });
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(item)}
                    className="inline-flex items-center rounded-lg border border-red-200 px-2.5 py-1.5 text-xs text-red-700 hover:bg-red-50 dark:border-red-900/60 dark:text-red-400 dark:hover:bg-red-950/60"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Subsidiary"
        message={`Remove "${deleteTarget?.name}" from MongoDB?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

// ============================================================================
// MODULE 7: PRODUCTS & CATEGORIES MANAGEMENT
// ============================================================================
interface ProductDoc {
  _id: string;
  name: string;
  slug: string;
  divisionId: string | { _id: string; name: string };
  subsidiaryId?: string | { _id: string; name: string } | null;
  categoryId?: string | { _id: string; name: string } | null;
  thumbnail: string;
  thumbnailPublicId?: string;
  images: { url: string; publicId?: string; alt?: string }[];
  shortDescription: string;
  description: string;
  technicalSpecs: { key: string; value: string }[];
  tags: string[];
  brochureUrl: string;
  brochurePublicId?: string;
  status: 'draft' | 'published' | 'archived';
  isFeatured: boolean;
  order: number;
}

interface CategoryDoc {
  _id: string;
  name: string;
  slug: string;
  description: string;
  order?: number;
  isPublished?: boolean;
}

export function ProductsModule({ notify }: { notify: NotifyFn }) {
  const [products, setProducts] = useState<ProductDoc[]>([]);
  const [categories, setCategories] = useState<CategoryDoc[]>([]);
  const [divisions, setDivisions] = useState<DivisionDoc[]>([]);
  const [subsidiaries, setSubsidiaries] = useState<SubsidiaryDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ProductDoc | null>(null);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const [newCategoryName, setNewCategoryName] = useState('');
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [editingCategoryName, setEditingCategoryName] = useState('');
  const [deleteCategoryTarget, setDeleteCategoryTarget] = useState<CategoryDoc | null>(null);

  const [form, setForm] = useState({
    name: '',
    slug: '',
    divisionId: '',
    subsidiaryId: '',
    categoryId: '',
    thumbnail: '/images/division-textiles.jpg',
    thumbnailPublicId: '',
    extraImagesText: '',
    shortDescription: '',
    description: '',
    technicalSpecs: [{ key: '', value: '' }],
    tagsText: '',
    brochureUrl: '',
    brochurePublicId: '',
    status: 'published' as 'draft' | 'published' | 'archived',
    isFeatured: false,
    order: 0,
  });

  const load = useCallback(() => {
    const params = new URLSearchParams({
      page: String(page),
      limit: '12',
    });
    if (search.trim()) params.set('search', search.trim());
    if (statusFilter) params.set('status', statusFilter);

    Promise.all([
      apiFetch<ProductDoc[]>(`/products/admin?${params.toString()}`),
      apiFetch<CategoryDoc[]>('/products/categories/admin'),
      apiFetch<DivisionDoc[]>('/divisions/admin'),
      apiFetch<SubsidiaryDoc[]>('/subsidiaries/admin'),
    ])
      .then(([pRes, cRes, dRes, sRes]) => {
        setProducts(pRes.data || []);
        setTotalPages(pRes.pagination?.totalPages || 1);
        setTotalCount(pRes.pagination?.total ?? (pRes.data?.length || 0));
        setCategories(cRes.data || []);
        setDivisions(dRes.data || []);
        setSubsidiaries(sRes.data || []);
      })
      .catch((err) => notify('error', err instanceof Error ? err.message : 'Load failed'))
      .finally(() => setLoading(false));
  }, [notify, page, search, statusFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreateCategory = async () => {
    if (!newCategoryName.trim()) return;
    try {
      await apiFetch('/products/categories', {
        method: 'POST',
        body: JSON.stringify({ name: newCategoryName.trim() }),
      });
      setNewCategoryName('');
      notify('success', 'Category added.');
      load();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to create category.');
    }
  };

  const handleSaveCategoryEdit = async () => {
    if (!editingCategoryId || !editingCategoryName.trim()) return;
    try {
      await apiFetch(`/products/categories/${editingCategoryId}`, {
        method: 'PUT',
        body: JSON.stringify({ name: editingCategoryName.trim() }),
      });
      setEditingCategoryId(null);
      setEditingCategoryName('');
      notify('success', 'Category updated.');
      load();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to update category.');
    }
  };

  const handleDeleteCategory = async () => {
    if (!deleteCategoryTarget) return;
    try {
      await apiFetch(`/products/categories/${deleteCategoryTarget._id}`, { method: 'DELETE' });
      setDeleteCategoryTarget(null);
      notify('success', 'Category deleted.');
      load();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to delete category.');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const images = [
        ...(form.thumbnail
          ? [{ url: form.thumbnail, publicId: form.thumbnailPublicId, alt: form.name }]
          : []),
        ...form.extraImagesText
          .split('\n')
          .map((u) => u.trim())
          .filter(Boolean)
          .map((url) => ({ url, alt: form.name })),
      ];

      const payload = {
        name: form.name,
        slug: form.slug || undefined,
        divisionId: form.divisionId,
        subsidiaryId: form.subsidiaryId || null,
        categoryId: form.categoryId || null,
        thumbnail: form.thumbnail,
        thumbnailPublicId: form.thumbnailPublicId,
        images,
        shortDescription: form.shortDescription,
        description: form.description,
        technicalSpecs: form.technicalSpecs.filter((s) => s.key.trim() && s.value.trim()),
        tags: form.tagsText
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
        brochureUrl: form.brochureUrl,
        brochurePublicId: form.brochurePublicId,
        status: form.status,
        isFeatured: form.isFeatured,
        order: form.order,
      };

      if (editingId && editingId !== 'new') {
        await apiFetch(`/products/${editingId}`, { method: 'PUT', body: JSON.stringify(payload) });
        notify('success', 'Product updated.');
      } else {
        await apiFetch('/products', { method: 'POST', body: JSON.stringify(payload) });
        notify('success', 'Product created.');
      }
      setEditingId(null);
      load();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await apiFetch(`/products/${deleteTarget._id}`, { method: 'DELETE' });
      notify('success', 'Product deleted.');
      setDeleteTarget(null);
      load();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  return (
    <div className="space-y-6">
      <ModuleHeader
        title="B2B Product Catalog Management"
        description="Manage export product lines, technical specifications, PDF brochures, categories, and division assignments."
        action={
          <button
            type="button"
            onClick={() => {
              setEditingId('new');
              setForm({
                name: '',
                slug: '',
                divisionId: divisions[0]?._id || '',
                subsidiaryId: '',
                categoryId: categories[0]?._id || '',
                thumbnail: '/images/division-textiles.jpg',
                thumbnailPublicId: '',
                extraImagesText: '',
                shortDescription: '',
                description: '',
                technicalSpecs: [{ key: 'Compliance', value: '' }],
                tagsText: '',
                brochureUrl: '',
                brochurePublicId: '',
                status: 'published',
                isFeatured: false,
                order: totalCount,
              });
            }}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-1.5 text-xs font-semibold text-white hover:bg-sky-700 dark:bg-sky-600 dark:hover:bg-sky-500"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Product</span>
          </button>
        }
      />

      {/* Quick Category Bar */}
      <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Categories:</span>
          <div className="flex flex-wrap gap-1.5">
            {categories.map((c) =>
              editingCategoryId === c._id ? (
                <div key={c._id} className="inline-flex items-center gap-1 rounded border border-sky-300 bg-sky-50 px-1.5 py-0.5 dark:border-sky-800 dark:bg-sky-950/60">
                  <input
                    type="text"
                    value={editingCategoryName}
                    onChange={(e) => setEditingCategoryName(e.target.value)}
                    className="w-28 bg-white px-1.5 py-0.5 text-[11px] rounded border border-slate-300 text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                  <button
                    type="button"
                    onClick={handleSaveCategoryEdit}
                    className="text-[11px] font-semibold text-sky-700 px-1 dark:text-sky-400"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingCategoryId(null)}
                    className="text-[11px] text-slate-500 px-1 dark:text-slate-400"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <span
                  key={c._id}
                  className="inline-flex items-center gap-1.5 rounded border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  <span>{c.name}</span>
                  <button
                    type="button"
                    aria-label={`Edit category ${c.name}`}
                    onClick={() => {
                      setEditingCategoryId(c._id);
                      setEditingCategoryName(c.name);
                    }}
                    className="text-slate-500 hover:text-sky-700 dark:text-slate-400 dark:hover:text-sky-400"
                  >
                    <Edit3 className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete category ${c.name}`}
                    onClick={() => setDeleteCategoryTarget(c)}
                    className="text-slate-500 hover:text-red-700 dark:text-slate-400 dark:hover:text-red-400"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </span>
              )
            )}
          </div>
          <div className="ml-auto flex items-center gap-2">
            <input
              type="text"
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              placeholder="New category name"
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
            <button
              type="button"
              onClick={handleCreateCategory}
              className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Add
            </button>
          </div>
        </div>

        {/* Search and Filter Toolbar */}
        <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 pt-3 dark:border-slate-800">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search products by name, tags, or summary..."
              className="w-full rounded-lg border border-slate-300 bg-white pl-8 pr-3 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            <option value="">All Statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="archived">Archived</option>
          </select>
          <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">{totalCount} total products</span>
        </div>
      </div>

      {editingId && (
        <form onSubmit={handleSave} className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
            <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
              {editingId === 'new' ? 'Create Product Line' : 'Edit Product Line'}
            </h3>
            <button type="button" onClick={() => setEditingId(null)}>
              <X className="h-4 w-4 text-slate-500 dark:text-slate-400" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Product Name *</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Slug (optional)</label>
              <input
                type="text"
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Division *</label>
              <select
                required
                value={form.divisionId}
                onChange={(e) => setForm({ ...form, divisionId: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                <option value="">Select Division</option>
                {divisions.map((d) => (
                  <option key={d._id} value={d._id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Subsidiary</label>
              <select
                value={form.subsidiaryId}
                onChange={(e) => setForm({ ...form, subsidiaryId: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                <option value="">None / Group Level</option>
                {subsidiaries.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Category</label>
              <select
                value={form.categoryId}
                onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                <option value="">Uncategorized</option>
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <MediaField
              label="Product Thumbnail"
              value={form.thumbnail}
              folder="products"
              onChange={(url, publicId) =>
                setForm({
                  ...form,
                  thumbnail: url,
                  thumbnailPublicId: publicId !== undefined ? publicId : '',
                })
              }
            />
            <MediaField
              label="PDF Brochure (Optional)"
              value={form.brochureUrl}
              folder="brochures"
              accept=".pdf,.doc,.docx"
              isDocument
              onChange={(url, publicId) =>
                setForm({
                  ...form,
                  brochureUrl: url,
                  brochurePublicId: publicId !== undefined ? publicId : '',
                })
              }
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Additional Image URLs (one per line)
            </label>
            <textarea
              rows={2}
              value={form.extraImagesText}
              onChange={(e) => setForm({ ...form, extraImagesText: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Short Description *</label>
            <textarea
              rows={2}
              required
              value={form.shortDescription}
              onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Full Description *</label>
            <textarea
              rows={3}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          {/* Technical Specs */}
          <div className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">Technical Specifications</span>
              <button
                type="button"
                onClick={() =>
                  setForm({
                    ...form,
                    technicalSpecs: [...form.technicalSpecs, { key: '', value: '' }],
                  })
                }
                className="text-xs font-semibold text-sky-700 dark:text-sky-400"
              >
                + Add Spec Row
              </button>
            </div>
            {form.technicalSpecs.map((spec, idx) => (
              <div key={idx} className="flex gap-2 items-center">
                <input
                  type="text"
                  placeholder="Property (e.g., GSM)"
                  value={spec.key}
                  onChange={(e) => {
                    const next = [...form.technicalSpecs];
                    next[idx] = { ...spec, key: e.target.value };
                    setForm({ ...form, technicalSpecs: next });
                  }}
                  className="w-1/3 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
                />
                <input
                  type="text"
                  placeholder="Value (e.g., 140 - 340 GSM)"
                  value={spec.value}
                  onChange={(e) => {
                    const next = [...form.technicalSpecs];
                    next[idx] = { ...spec, value: e.target.value };
                    setForm({ ...form, technicalSpecs: next });
                  }}
                  className="flex-1 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
                />
                <button
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      technicalSpecs: form.technicalSpecs.filter((_, i) => i !== idx),
                    })
                  }
                  className="text-red-700 dark:text-red-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-5 items-center">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Tags (comma-separated)</label>
              <input
                type="text"
                value={form.tagsText}
                onChange={(e) => setForm({ ...form, tagsText: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Status</label>
              <select
                value={form.status}
                onChange={(e) =>
                  setForm({
                    ...form,
                    status: e.target.value as 'draft' | 'published' | 'archived',
                  })
                }
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
                <option value="archived">Archived</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Display Order</label>
              <input
                type="number"
                min={0}
                value={form.order}
                onChange={(e) => setForm({ ...form, order: Number(e.target.value) })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
            <label className="flex items-center gap-2 text-xs font-medium text-slate-700 pt-4 dark:text-slate-300">
              <input
                type="checkbox"
                checked={form.isFeatured}
                onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
              />
              <span>Featured on Home</span>
            </label>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditingId(null)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-lg bg-sky-700 px-5 py-2 text-xs font-semibold text-white hover:bg-sky-800 dark:bg-sky-600 dark:hover:bg-sky-500"
            >
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
              <span>Save Product</span>
            </button>
          </div>
        </form>
      )}

      <div className="rounded-xl border border-slate-200 bg-white divide-y divide-slate-200 dark:border-slate-800 dark:bg-slate-900 dark:divide-slate-800">
        {loading ? (
          <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">Loading products...</div>
        ) : products.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">No products match the current filters.</div>
        ) : (
          products.map((prod) => (
            <div
              key={prod._id}
              className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-center gap-4 min-w-0">
                <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-950">
                  <Image
                    src={prod.thumbnail || '/images/division-textiles.jpg'}
                    alt={prod.name}
                    fill
                    referrerPolicy="no-referrer"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-semibold text-slate-900 dark:text-white">{prod.name}</span>
                    <span className="border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] uppercase text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      {prod.status}
                    </span>
                    {prod.isFeatured && (
                      <span className="border border-sky-200 bg-sky-50 px-2 py-0.5 text-[10px] font-semibold text-sky-800 dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-300">
                        Featured
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500 truncate dark:text-slate-400">
                    {typeof prod.divisionId === 'object' ? prod.divisionId?.name : ''} ·{' '}
                    {prod.shortDescription}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(prod._id);
                    setForm({
                      name: prod.name,
                      slug: prod.slug,
                      divisionId:
                        typeof prod.divisionId === 'object'
                          ? prod.divisionId?._id || ''
                          : prod.divisionId,
                      subsidiaryId:
                        prod.subsidiaryId && typeof prod.subsidiaryId === 'object'
                          ? prod.subsidiaryId._id
                          : (prod.subsidiaryId as string) || '',
                      categoryId:
                        prod.categoryId && typeof prod.categoryId === 'object'
                          ? prod.categoryId._id
                          : (prod.categoryId as string) || '',
                      thumbnail: prod.thumbnail,
                      thumbnailPublicId: prod.thumbnailPublicId || '',
                      extraImagesText: (prod.images || [])
                        .map((i) => i.url)
                        .filter((u) => u !== prod.thumbnail)
                        .join('\n'),
                      shortDescription: prod.shortDescription,
                      description: prod.description,
                      technicalSpecs: prod.technicalSpecs?.length
                        ? prod.technicalSpecs
                        : [{ key: '', value: '' }],
                      tagsText: (prod.tags || []).join(', '),
                      brochureUrl: prod.brochureUrl || '',
                      brochurePublicId: prod.brochurePublicId || '',
                      status: prod.status,
                      isFeatured: prod.isFeatured ?? false,
                      order: prod.order ?? 0,
                    });
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(prod)}
                  className="inline-flex items-center rounded-lg border border-red-200 px-2.5 py-1.5 text-xs text-red-700 hover:bg-red-50 dark:border-red-900/60 dark:text-red-400 dark:hover:bg-red-950/60"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
          <span>
            Page {page} of {totalPages}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-slate-700 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-slate-700 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              Next
            </button>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Product"
        message={`Delete "${deleteTarget?.name}" and its uploaded media references?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <ConfirmDialog
        open={Boolean(deleteCategoryTarget)}
        title="Delete Category"
        message={`Delete category "${deleteCategoryTarget?.name}"? Products using this category will remain uncategorized.`}
        onConfirm={handleDeleteCategory}
        onCancel={() => setDeleteCategoryTarget(null)}
      />
    </div>
  );
}

// ============================================================================
// MODULE 8: SERVICES MANAGEMENT
// ============================================================================
interface ServiceDoc {
  _id: string;
  divisionId?: string | { _id: string; name: string } | null;
  title: string;
  summary: string;
  description: string;
  deliverables: string[];
  order: number;
  isPublished: boolean;
}

export function ServicesModule({ notify }: { notify: NotifyFn }) {
  const [items, setItems] = useState<ServiceDoc[]>([]);
  const [divisions, setDivisions] = useState<DivisionDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ServiceDoc | null>(null);

  const [form, setForm] = useState({
    divisionId: '',
    title: '',
    summary: '',
    description: '',
    deliverablesText: '',
    order: 0,
    isPublished: true,
  });

  const load = useCallback(() => {
    Promise.all([apiFetch<ServiceDoc[]>('/services/admin'), apiFetch<DivisionDoc[]>('/divisions/admin')])
      .then(([sRes, dRes]) => {
        setItems(sRes.data || []);
        setDivisions(dRes.data || []);
      })
      .catch((err) => notify('error', err instanceof Error ? err.message : 'Load failed'))
      .finally(() => setLoading(false));
  }, [notify]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        divisionId: form.divisionId || null,
        title: form.title,
        summary: form.summary,
        description: form.description,
        deliverables: form.deliverablesText
          .split('\n')
          .map((d) => d.trim())
          .filter(Boolean),
        order: form.order,
        isPublished: form.isPublished,
      };
      if (editingId && editingId !== 'new') {
        await apiFetch(`/services/${editingId}`, { method: 'PUT', body: JSON.stringify(payload) });
        notify('success', 'Service updated.');
      } else {
        await apiFetch('/services', { method: 'POST', body: JSON.stringify(payload) });
        notify('success', 'Service created.');
      }
      setEditingId(null);
      load();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await apiFetch(`/services/${deleteTarget._id}`, { method: 'DELETE' });
      notify('success', 'Service deleted.');
      setDeleteTarget(null);
      load();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  return (
    <div className="space-y-6">
      <ModuleHeader
        title="B2B Services Management"
        description="Manage industrial manufacturing, cold-chain processing, and EPC turnkey services."
        action={
          <button
            type="button"
            onClick={() => {
              setEditingId('new');
              setForm({
                divisionId: divisions[0]?._id || '',
                title: '',
                summary: '',
                description: '',
                deliverablesText: '',
                order: items.length,
                isPublished: true,
              });
            }}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-1.5 text-xs font-semibold text-white hover:bg-sky-700 dark:bg-sky-600 dark:hover:bg-sky-500"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Service</span>
          </button>
        }
      />

      {editingId && (
        <form onSubmit={handleSave} className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Service Title *</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Division</label>
              <select
                value={form.divisionId}
                onChange={(e) => setForm({ ...form, divisionId: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                <option value="">Group Level</option>
                {divisions.map((d) => (
                  <option key={d._id} value={d._id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Summary *</label>
            <textarea
              rows={2}
              required
              value={form.summary}
              onChange={(e) => setForm({ ...form, summary: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Full Description</label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Deliverables (one per line)</label>
              <textarea
                rows={3}
                value={form.deliverablesText}
                onChange={(e) => setForm({ ...form, deliverablesText: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Display Order</label>
              <input
                type="number"
                min={0}
                value={form.order}
                onChange={(e) => setForm({ ...form, order: Number(e.target.value) })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
            <label className="flex items-center gap-2 pt-4 text-xs font-medium text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={form.isPublished}
                onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
              />
              <span>Published on Public Pages</span>
            </label>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditingId(null)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-lg bg-sky-700 px-5 py-2 text-xs font-semibold text-white hover:bg-sky-800 dark:bg-sky-600 dark:hover:bg-sky-500"
            >
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
              <span>Save Service</span>
            </button>
          </div>
        </form>
      )}

      <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
        {loading ? (
          <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">Loading services...</div>
        ) : (
          items.map((srv) => (
            <div key={srv._id} className="flex items-center justify-between gap-4 p-4">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-white">
                  <span>{srv.title}</span>
                  {!srv.isPublished && (
                    <span className="border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold uppercase text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/50 dark:text-amber-300">
                      Draft
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{srv.summary}</p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(srv._id);
                    setForm({
                      divisionId:
                        srv.divisionId && typeof srv.divisionId === 'object'
                          ? srv.divisionId._id
                          : (srv.divisionId as string) || '',
                      title: srv.title,
                      summary: srv.summary,
                      description: srv.description || '',
                      deliverablesText: (srv.deliverables || []).join('\n'),
                      order: srv.order ?? 0,
                      isPublished: srv.isPublished ?? true,
                    });
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(srv)}
                  className="inline-flex items-center rounded-lg border border-red-200 px-2.5 py-1.5 text-xs text-red-700 hover:bg-red-50 dark:border-red-900/60 dark:text-red-400 dark:hover:bg-red-950/60"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Service"
        message={`Delete "${deleteTarget?.title}"?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
