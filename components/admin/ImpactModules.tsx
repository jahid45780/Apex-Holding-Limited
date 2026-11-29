'use client';

import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import { Edit3, Loader2, Plus, Save, Trash2, X } from 'lucide-react';
import { apiFetch } from '@/lib/api-client';
import { ConfirmDialog, MediaField, ModuleHeader } from './AdminUI';

type NotifyFn = (type: 'success' | 'error', text: string) => void;

// ============================================================================
// MODULE 9: SUSTAINABILITY & CERTIFICATIONS MANAGEMENT
// ============================================================================
interface SustainabilityForm {
  overview: string;
  greenManufacturing: string;
  initiatives: { index: string; title: string; summary: string; highlights: string[]; isPublished: boolean }[];
  images: { url: string; publicId?: string; caption: string }[];
  reports: { title: string; year: string; url: string; publicId?: string }[];
  isPublished: boolean;
}

interface CertDoc {
  _id: string;
  name: string;
  scope: string;
  issuer: string;
  url: string;
  order: number;
  isPublished: boolean;
}

export function SustainabilityModule({ notify }: { notify: NotifyFn }) {
  const [form, setForm] = useState<SustainabilityForm | null>(null);
  const [certs, setCerts] = useState<CertDoc[]>([]);
  const [editingCertId, setEditingCertId] = useState<string | null>(null);
  const [certForm, setCertForm] = useState({ name: '', scope: '', issuer: '', url: '' });
  const [deleteCertTarget, setDeleteCertTarget] = useState<CertDoc | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    Promise.all([
      apiFetch<SustainabilityForm | null>('/sustainability/admin'),
      apiFetch<CertDoc[]>('/certifications/admin'),
    ])
      .then(([sRes, cRes]) => {
        setForm(
          sRes.data || {
            overview: '',
            greenManufacturing: '',
            initiatives: [],
            images: [],
            reports: [],
            isPublished: true,
          }
        );
        setCerts(cRes.data || []);
      })
      .catch((err) => notify('error', err instanceof Error ? err.message : 'Load failed'));
  }, [notify]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    try {
      await apiFetch('/sustainability', { method: 'PUT', body: JSON.stringify(form) });
      notify('success', 'Sustainability content published.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const saveCert = async () => {
    if (!certForm.name.trim() || !certForm.scope.trim()) return;
    try {
      if (editingCertId) {
        await apiFetch(`/certifications/${editingCertId}`, {
          method: 'PUT',
          body: JSON.stringify(certForm),
        });
        notify('success', 'Certification updated.');
      } else {
        await apiFetch('/certifications', {
          method: 'POST',
          body: JSON.stringify({ ...certForm, order: certs.length }),
        });
        notify('success', 'Certification added.');
      }
      setEditingCertId(null);
      setCertForm({ name: '', scope: '', issuer: '', url: '' });
      load();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to save certification.');
    }
  };

  const confirmRemoveCert = async () => {
    if (!deleteCertTarget) return;
    try {
      await apiFetch(`/certifications/${deleteCertTarget._id}`, { method: 'DELETE' });
      setDeleteCertTarget(null);
      notify('success', 'Certification removed.');
      load();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  if (!form) return <div className="py-10 text-center text-xs text-slate-500 dark:text-slate-400">Loading...</div>;

  return (
    <div className="space-y-6">
      <form onSubmit={handleSave} className="space-y-6">
        <ModuleHeader
          title="Sustainability & Compliance Management"
          description="Manage ESG strategy, green manufacturing pillars, facility imagery, PDF reports, and third-party audits."
          action={
            <button
              type="submit"
              disabled={saving}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-sky-700 px-5 py-1.5 text-xs font-semibold text-white hover:bg-sky-800 dark:bg-sky-600 dark:hover:bg-sky-500"
            >
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
              <span>Save Sustainability</span>
            </button>
          }
        />

        <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Sustainability Overview</label>
            <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={form.isPublished}
                onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
              />
              <span>Published on Public Pages</span>
            </label>
          </div>
          <textarea
            rows={3}
            value={form.overview}
            onChange={(e) => setForm({ ...form, overview: e.target.value })}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Green Manufacturing Mechanism</label>
            <textarea
              rows={2}
              value={form.greenManufacturing}
              onChange={(e) => setForm({ ...form, greenManufacturing: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">Sustainability Pillars</h3>
            <button
              type="button"
              onClick={() =>
                setForm({
                  ...form,
                  initiatives: [
                    ...form.initiatives,
                    {
                      index: `0${form.initiatives.length + 1}.`,
                      title: '',
                      summary: '',
                      highlights: [],
                      isPublished: true,
                    },
                  ],
                })
              }
              className="text-xs font-semibold text-sky-700 dark:text-sky-400"
            >
              + Add Initiative
            </button>
          </div>
          {form.initiatives.map((init, idx) => (
            <div key={idx} className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
              <div className="flex gap-2 items-center">
                <input
                  type="text"
                  value={init.index}
                  onChange={(e) => {
                    const next = [...form.initiatives];
                    next[idx] = { ...init, index: e.target.value };
                    setForm({ ...form, initiatives: next });
                  }}
                  className="w-16 rounded border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
                <input
                  type="text"
                  placeholder="Title"
                  value={init.title}
                  onChange={(e) => {
                    const next = [...form.initiatives];
                    next[idx] = { ...init, title: e.target.value };
                    setForm({ ...form, initiatives: next });
                  }}
                  className="flex-1 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
                />
                <label className="flex items-center gap-1.5 text-[11px] font-medium text-slate-600 px-2 dark:text-slate-400">
                  <input
                    type="checkbox"
                    checked={init.isPublished ?? true}
                    onChange={(e) => {
                      const next = [...form.initiatives];
                      next[idx] = { ...init, isPublished: e.target.checked };
                      setForm({ ...form, initiatives: next });
                    }}
                  />
                  <span>Published</span>
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      initiatives: form.initiatives.filter((_, i) => i !== idx),
                    })
                  }
                  className="text-red-700 dark:text-red-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <textarea
                rows={2}
                placeholder="Summary"
                value={init.summary}
                onChange={(e) => {
                  const next = [...form.initiatives];
                  next[idx] = { ...init, summary: e.target.value };
                  setForm({ ...form, initiatives: next });
                }}
                className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
              />
              <textarea
                rows={2}
                placeholder="Bullet highlights (one per line)"
                value={(init.highlights || []).join('\n')}
                onChange={(e) => {
                  const next = [...form.initiatives];
                  next[idx] = {
                    ...init,
                    highlights: e.target.value
                      .split('\n')
                      .map((l) => l.trim())
                      .filter(Boolean),
                  };
                  setForm({ ...form, initiatives: next });
                }}
                className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
              />
            </div>
          ))}
        </div>

        {/* Facility Images */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">Green Facility Imagery</h3>
            <button
              type="button"
              onClick={() =>
                setForm({
                  ...form,
                  images: [...(form.images || []), { url: '', publicId: '', caption: '' }],
                })
              }
              className="text-xs font-semibold text-sky-700 dark:text-sky-400"
            >
              + Add Image
            </button>
          </div>
          {(form.images || []).map((img, idx) => (
            <div key={idx} className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
              <div className="flex justify-between gap-2">
                <input
                  type="text"
                  placeholder="Caption (e.g., Biological Effluent Treatment Plant)"
                  value={img.caption}
                  onChange={(e) => {
                    const next = [...form.images];
                    next[idx] = { ...img, caption: e.target.value };
                    setForm({ ...form, images: next });
                  }}
                  className="flex-1 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
                />
                <button
                  type="button"
                  onClick={() =>
                    setForm({ ...form, images: form.images.filter((_, i) => i !== idx) })
                  }
                  className="text-red-700 dark:text-red-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <MediaField
                label="Image Asset"
                value={img.url}
                folder="sustainability"
                onChange={(url, publicId) => {
                  const next = [...form.images];
                  next[idx] = { ...img, url, publicId: publicId !== undefined ? publicId : '' };
                  setForm({ ...form, images: next });
                }}
              />
            </div>
          ))}
        </div>

        {/* ESG Reports */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">ESG & Audit Reports (PDF)</h3>
            <button
              type="button"
              onClick={() =>
                setForm({
                  ...form,
                  reports: [...(form.reports || []), { title: '', year: '2026', url: '', publicId: '' }],
                })
              }
              className="text-xs font-semibold text-sky-700 dark:text-sky-400"
            >
              + Add Report
            </button>
          </div>
          {(form.reports || []).map((rep, idx) => (
            <div key={idx} className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
              <div className="flex gap-2 items-center">
                <input
                  type="text"
                  placeholder="Report Title"
                  value={rep.title}
                  onChange={(e) => {
                    const next = [...form.reports];
                    next[idx] = { ...rep, title: e.target.value };
                    setForm({ ...form, reports: next });
                  }}
                  className="flex-1 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
                />
                <input
                  type="text"
                  placeholder="Year"
                  value={rep.year}
                  onChange={(e) => {
                    const next = [...form.reports];
                    next[idx] = { ...rep, year: e.target.value };
                    setForm({ ...form, reports: next });
                  }}
                  className="w-24 rounded border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
                />
                <button
                  type="button"
                  onClick={() =>
                    setForm({ ...form, reports: form.reports.filter((_, i) => i !== idx) })
                  }
                  className="text-red-700 dark:text-red-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <MediaField
                label="Report PDF URL"
                value={rep.url}
                folder="reports"
                accept=".pdf,.doc,.docx"
                isDocument
                onChange={(url, publicId) => {
                  const next = [...form.reports];
                  next[idx] = { ...rep, url, publicId: publicId !== undefined ? publicId : '' };
                  setForm({ ...form, reports: next });
                }}
              />
            </div>
          ))}
        </div>
      </form>

      {/* Certifications CRUD */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
            Global Compliance Certifications
          </h3>
          {editingCertId && (
            <button
              type="button"
              onClick={() => {
                setEditingCertId(null);
                setCertForm({ name: '', scope: '', issuer: '', url: '' });
              }}
              className="text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            >
              Cancel Edit
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-6">
          <input
            type="text"
            placeholder="Code (e.g., GOTS)"
            value={certForm.name}
            onChange={(e) => setCertForm({ ...certForm, name: e.target.value })}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
          />
          <input
            type="text"
            placeholder="Scope"
            value={certForm.scope}
            onChange={(e) => setCertForm({ ...certForm, scope: e.target.value })}
            className="sm:col-span-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
          />
          <input
            type="text"
            placeholder="Issuer"
            value={certForm.issuer}
            onChange={(e) => setCertForm({ ...certForm, issuer: e.target.value })}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
          />
          <input
            type="url"
            placeholder="Verification URL"
            value={certForm.url}
            onChange={(e) => setCertForm({ ...certForm, url: e.target.value })}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
          />
          <button
            type="button"
            onClick={saveCert}
            className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-700 dark:bg-sky-600 dark:hover:bg-sky-500"
          >
            {editingCertId ? 'Update' : 'Add Certification'}
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {certs.map((c) => (
            <div
              key={c._id}
              className="flex items-start justify-between rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs dark:border-slate-800 dark:bg-slate-950"
            >
              <div>
                <div className="font-bold text-slate-900 dark:text-white">{c.name}</div>
                <div className="text-slate-600 dark:text-slate-300">{c.scope}</div>
                {c.issuer && <div className="text-[11px] text-slate-500 mt-0.5 dark:text-slate-400">{c.issuer}</div>}
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  aria-label={`Edit ${c.name}`}
                  onClick={() => {
                    setEditingCertId(c._id);
                    setCertForm({
                      name: c.name,
                      scope: c.scope,
                      issuer: c.issuer || '',
                      url: c.url || '',
                    });
                  }}
                  className="text-slate-600 hover:text-sky-700 dark:text-slate-400 dark:hover:text-sky-400"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  aria-label={`Delete ${c.name}`}
                  onClick={() => setDeleteCertTarget(c)}
                  className="text-red-700 dark:text-red-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(deleteCertTarget)}
        title="Delete Certification"
        message={`Delete "${deleteCertTarget?.name}" from compliance certifications?`}
        onConfirm={confirmRemoveCert}
        onCancel={() => setDeleteCertTarget(null)}
      />
    </div>
  );
}

// ============================================================================
// MODULE 10: CSR MANAGEMENT
// ============================================================================
interface CSRForm {
  introduction: string;
  activities: { title: string; category: string; impactMetric: string; description: string }[];
  socialInitiatives: { title: string; partner: string; description: string }[];
  gallery: { url: string; publicId?: string; caption: string }[];
  reports: { title: string; year: string; url: string; publicId?: string }[];
  isPublished: boolean;
}

export function CSRModule({ notify }: { notify: NotifyFn }) {
  const [form, setForm] = useState<CSRForm | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiFetch<CSRForm | null>('/csr/admin')
      .then((res) =>
        setForm(
          res.data || {
            introduction: '',
            activities: [],
            socialInitiatives: [],
            gallery: [],
            reports: [],
            isPublished: true,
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
      await apiFetch('/csr', { method: 'PUT', body: JSON.stringify(form) });
      notify('success', 'CSR content updated.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  if (!form) return <div className="py-10 text-center text-xs text-slate-500 dark:text-slate-400">Loading CSR...</div>;

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <ModuleHeader
        title="Corporate Social Responsibility (CSR)"
        description="Manage workforce welfare programs, ILO partnerships, childcare/clinic initiatives, gallery imagery, and impact reports."
        action={
          <button
            type="submit"
            disabled={saving}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-sky-700 px-5 py-1.5 text-xs font-semibold text-white hover:bg-sky-800 dark:bg-sky-600 dark:hover:bg-sky-500"
          >
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            <span>Save CSR</span>
          </button>
        }
      />

      <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between">
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">CSR Introduction</label>
          <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={form.isPublished}
              onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
            />
            <span>Published on Public Pages</span>
          </label>
        </div>
        <textarea
          rows={3}
          value={form.introduction}
          onChange={(e) => setForm({ ...form, introduction: e.target.value })}
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        />
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-3 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">CSR Activities</h3>
          <button
            type="button"
            onClick={() =>
              setForm({
                ...form,
                activities: [
                  ...form.activities,
                  { title: '', category: '', impactMetric: '', description: '' },
                ],
              })
            }
            className="text-xs font-semibold text-sky-700 dark:text-sky-400"
          >
            + Add Activity
          </button>
        </div>
        {form.activities.map((act, idx) => (
          <div key={idx} className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
              <input
                type="text"
                placeholder="Program Title"
                value={act.title}
                onChange={(e) => {
                  const next = [...form.activities];
                  next[idx] = { ...act, title: e.target.value };
                  setForm({ ...form, activities: next });
                }}
                className="sm:col-span-5 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
              />
              <input
                type="text"
                placeholder="Category"
                value={act.category}
                onChange={(e) => {
                  const next = [...form.activities];
                  next[idx] = { ...act, category: e.target.value };
                  setForm({ ...form, activities: next });
                }}
                className="sm:col-span-3 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
              />
              <input
                type="text"
                placeholder="Impact Metric"
                value={act.impactMetric}
                onChange={(e) => {
                  const next = [...form.activities];
                  next[idx] = { ...act, impactMetric: e.target.value };
                  setForm({ ...form, activities: next });
                }}
                className="sm:col-span-3 rounded border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
              />
              <button
                type="button"
                onClick={() =>
                  setForm({ ...form, activities: form.activities.filter((_, i) => i !== idx) })
                }
                className="sm:col-span-1 text-red-700 justify-self-end dark:text-red-400"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
            <textarea
              rows={2}
              placeholder="Description"
              value={act.description}
              onChange={(e) => {
                const next = [...form.activities];
                next[idx] = { ...act, description: e.target.value };
                setForm({ ...form, activities: next });
              }}
              className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
          </div>
        ))}
      </div>

      {/* Social Initiatives */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-3 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">Social Initiatives & Partnerships</h3>
          <button
            type="button"
            onClick={() =>
              setForm({
                ...form,
                socialInitiatives: [
                  ...(form.socialInitiatives || []),
                  { title: '', partner: '', description: '' },
                ],
              })
            }
            className="text-xs font-semibold text-sky-700 dark:text-sky-400"
          >
            + Add Social Initiative
          </button>
        </div>
        {(form.socialInitiatives || []).map((soc, idx) => (
          <div key={idx} className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Initiative Title"
                value={soc.title}
                onChange={(e) => {
                  const next = [...form.socialInitiatives];
                  next[idx] = { ...soc, title: e.target.value };
                  setForm({ ...form, socialInitiatives: next });
                }}
                className="flex-1 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
              />
              <input
                type="text"
                placeholder="Partner Organization (e.g., ILO, UNICEF)"
                value={soc.partner}
                onChange={(e) => {
                  const next = [...form.socialInitiatives];
                  next[idx] = { ...soc, partner: e.target.value };
                  setForm({ ...form, socialInitiatives: next });
                }}
                className="flex-1 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
              />
              <button
                type="button"
                onClick={() =>
                  setForm({
                    ...form,
                    socialInitiatives: form.socialInitiatives.filter((_, i) => i !== idx),
                  })
                }
                className="text-red-700 dark:text-red-400"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
            <textarea
              rows={2}
              placeholder="Description"
              value={soc.description}
              onChange={(e) => {
                const next = [...form.socialInitiatives];
                next[idx] = { ...soc, description: e.target.value };
                setForm({ ...form, socialInitiatives: next });
              }}
              className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
          </div>
        ))}
      </div>

      {/* CSR Gallery */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-3 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">CSR Field Gallery</h3>
          <button
            type="button"
            onClick={() =>
              setForm({
                ...form,
                gallery: [...(form.gallery || []), { url: '', publicId: '', caption: '' }],
              })
            }
            className="text-xs font-semibold text-sky-700 dark:text-sky-400"
          >
            + Add Photo
          </button>
        </div>
        {(form.gallery || []).map((img, idx) => (
          <div key={idx} className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Caption"
                value={img.caption}
                onChange={(e) => {
                  const next = [...form.gallery];
                  next[idx] = { ...img, caption: e.target.value };
                  setForm({ ...form, gallery: next });
                }}
                className="flex-1 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
              />
              <button
                type="button"
                onClick={() =>
                  setForm({ ...form, gallery: form.gallery.filter((_, i) => i !== idx) })
                }
                className="text-red-700 dark:text-red-400"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
            <MediaField
              label="Gallery Image"
              value={img.url}
              folder="csr"
              onChange={(url, publicId) => {
                const next = [...form.gallery];
                next[idx] = { ...img, url, publicId: publicId !== undefined ? publicId : '' };
                setForm({ ...form, gallery: next });
              }}
            />
          </div>
        ))}
      </div>

      {/* CSR Impact Reports */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-3 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">CSR Annual Impact Reports (PDF)</h3>
          <button
            type="button"
            onClick={() =>
              setForm({
                ...form,
                reports: [...(form.reports || []), { title: '', year: '2026', url: '', publicId: '' }],
              })
            }
            className="text-xs font-semibold text-sky-700 dark:text-sky-400"
          >
            + Add Report
          </button>
        </div>
        {(form.reports || []).map((rep, idx) => (
          <div key={idx} className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Report Title"
                value={rep.title}
                onChange={(e) => {
                  const next = [...form.reports];
                  next[idx] = { ...rep, title: e.target.value };
                  setForm({ ...form, reports: next });
                }}
                className="flex-1 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
              />
              <input
                type="text"
                placeholder="Year"
                value={rep.year}
                onChange={(e) => {
                  const next = [...form.reports];
                  next[idx] = { ...rep, year: e.target.value };
                  setForm({ ...form, reports: next });
                }}
                className="w-24 rounded border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
              />
              <button
                type="button"
                onClick={() =>
                  setForm({ ...form, reports: form.reports.filter((_, i) => i !== idx) })
                }
                className="text-red-700 dark:text-red-400"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
            <MediaField
              label="Report PDF URL"
              value={rep.url}
              folder="reports"
              accept=".pdf,.doc,.docx"
              isDocument
              onChange={(url, publicId) => {
                const next = [...form.reports];
                next[idx] = { ...rep, url, publicId: publicId !== undefined ? publicId : '' };
                setForm({ ...form, reports: next });
              }}
            />
          </div>
        ))}
      </div>
    </form>
  );
}

// ============================================================================
// MODULE 14: TEAM MANAGEMENT
// ============================================================================
interface TeamDoc {
  _id: string;
  name: string;
  designation: string;
  department: string;
  profileImage: string;
  profilePublicId?: string;
  biography: string;
  socialLinks?: { linkedin?: string; email?: string };
  order: number;
  isPublished: boolean;
}

export function TeamModule({ notify }: { notify: NotifyFn }) {
  const [items, setItems] = useState<TeamDoc[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: '',
    designation: '',
    department: 'Executive Leadership',
    profileImage: '',
    profilePublicId: '',
    biography: '',
    socialLinks: { linkedin: '', email: '' },
    order: 0,
    isPublished: true,
  });
  const [deleteTarget, setDeleteTarget] = useState<TeamDoc | null>(null);

  const load = useCallback(() => {
    apiFetch<TeamDoc[]>('/team/admin')
      .then((res) => setItems(res.data || []))
      .catch((err) => notify('error', err instanceof Error ? err.message : 'Load failed'));
  }, [notify]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId && editingId !== 'new') {
        await apiFetch(`/team/${editingId}`, { method: 'PUT', body: JSON.stringify(form) });
      } else {
        await apiFetch('/team', { method: 'POST', body: JSON.stringify(form) });
      }
      notify('success', 'Team profile saved.');
      setEditingId(null);
      load();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Save failed.');
    }
  };

  return (
    <div className="space-y-6">
      <ModuleHeader
        title="Leadership & Team Management"
        description="Manage executive leadership profiles and directorates displayed on the About page."
        action={
          <button
            type="button"
            onClick={() => {
              setEditingId('new');
              setForm({
                name: '',
                designation: '',
                department: 'Executive Leadership',
                profileImage: '',
                profilePublicId: '',
                biography: '',
                socialLinks: { linkedin: '', email: '' },
                order: items.length,
                isPublished: true,
              });
            }}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-1.5 text-xs font-semibold text-white hover:bg-sky-700 dark:bg-sky-600 dark:hover:bg-sky-500"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Member</span>
          </button>
        }
      />

      {editingId && (
        <form onSubmit={handleSave} className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <input
              type="text"
              required
              placeholder="Name / Directorate"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
            <input
              type="text"
              required
              placeholder="Designation"
              value={form.designation}
              onChange={(e) => setForm({ ...form, designation: e.target.value })}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
            <input
              type="text"
              placeholder="Department"
              value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value })}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
          </div>
          <MediaField
            label="Profile Image (optional)"
            value={form.profileImage}
            folder="team"
            onChange={(url, publicId) =>
              setForm({
                ...form,
                profileImage: url,
                profilePublicId: publicId !== undefined ? publicId : '',
              })
            }
          />
          <textarea
            rows={2}
            placeholder="Short Biography"
            value={form.biography}
            onChange={(e) => setForm({ ...form, biography: e.target.value })}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4 items-center">
            <input
              type="url"
              placeholder="LinkedIn Profile URL"
              value={form.socialLinks.linkedin}
              onChange={(e) =>
                setForm({
                  ...form,
                  socialLinks: { ...form.socialLinks, linkedin: e.target.value },
                })
              }
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
            <input
              type="email"
              placeholder="Corporate Email"
              value={form.socialLinks.email}
              onChange={(e) =>
                setForm({
                  ...form,
                  socialLinks: { ...form.socialLinks, email: e.target.value },
                })
              }
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
            <input
              type="number"
              min={0}
              placeholder="Order"
              value={form.order}
              onChange={(e) => setForm({ ...form, order: Number(e.target.value) })}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
            <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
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
              className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-sky-700 px-5 py-2 text-xs font-semibold text-white hover:bg-sky-800 dark:bg-sky-600 dark:hover:bg-sky-500"
            >
              Save Member
            </button>
          </div>
        </form>
      )}

      <div className="rounded-xl border border-slate-200 bg-white divide-y divide-slate-200 dark:border-slate-800 dark:bg-slate-900 dark:divide-slate-800">
        {items.map((m) => (
          <div key={m._id} className="flex items-center justify-between p-4 text-xs">
            <div>
              <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
                <span>{m.name}</span>
                {!m.isPublished && (
                  <span className="border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold uppercase text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/50 dark:text-amber-300">
                    Draft
                  </span>
                )}
              </div>
              <div className="text-slate-500 dark:text-slate-400">
                {m.designation} · {m.department}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setEditingId(m._id);
                  setForm({
                    name: m.name,
                    designation: m.designation,
                    department: m.department,
                    profileImage: m.profileImage || '',
                    profilePublicId: m.profilePublicId || '',
                    biography: m.biography || '',
                    socialLinks: {
                      linkedin: m.socialLinks?.linkedin || '',
                      email: m.socialLinks?.email || '',
                    },
                    order: m.order ?? 0,
                    isPublished: m.isPublished ?? true,
                  });
                }}
                className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <Edit3 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget(m)}
                className="rounded-lg border border-red-200 px-2.5 py-1.5 text-red-700 hover:bg-red-50 dark:border-red-900/60 dark:text-red-400 dark:hover:bg-red-950/60"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Team Member"
        message={`Delete "${deleteTarget?.name}"?`}
        onConfirm={async () => {
          if (!deleteTarget) return;
          try {
            await apiFetch(`/team/${deleteTarget._id}`, { method: 'DELETE' });
            setDeleteTarget(null);
            notify('success', 'Team member removed.');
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
// MODULE 15: GALLERY / MEDIA MANAGEMENT
// ============================================================================
interface GalleryDoc {
  _id: string;
  title: string;
  category: string;
  mediaType: 'image' | 'video' | 'document';
  url: string;
  publicId?: string;
  youtubeId?: string;
  duration?: string;
  description?: string;
  order: number;
  isPublished: boolean;
}

export function GalleryModule({ notify }: { notify: NotifyFn }) {
  const [items, setItems] = useState<GalleryDoc[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<GalleryDoc | null>(null);
  const [form, setForm] = useState({
    title: '',
    category: 'Manufacturing Operations',
    mediaType: 'image' as 'image' | 'video' | 'document',
    url: '',
    publicId: '',
    youtubeId: '',
    duration: '',
    description: '',
    order: 0,
    isPublished: true,
  });

  const load = useCallback(() => {
    apiFetch<GalleryDoc[]>('/gallery/admin')
      .then((res) => setItems(res.data || []))
      .catch((err) => notify('error', err instanceof Error ? err.message : 'Load failed'));
  }, [notify]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId && editingId !== 'new') {
        await apiFetch(`/gallery/${editingId}`, { method: 'PUT', body: JSON.stringify(form) });
      } else {
        await apiFetch('/gallery', { method: 'POST', body: JSON.stringify(form) });
      }
      notify('success', 'Media item saved.');
      setEditingId(null);
      load();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Save failed.');
    }
  };

  return (
    <div className="space-y-6">
      <ModuleHeader
        title="Gallery & Corporate Media Library"
        description="Manage Cloudinary images, corporate documentary videos, and downloadable documents."
        action={
          <button
            type="button"
            onClick={() => {
              setEditingId('new');
              setForm({
                title: '',
                category: 'Manufacturing Operations',
                mediaType: 'image',
                url: '',
                publicId: '',
                youtubeId: '',
                duration: '',
                description: '',
                order: items.length,
                isPublished: true,
              });
            }}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-1.5 text-xs font-semibold text-white hover:bg-sky-700 dark:bg-sky-600 dark:hover:bg-sky-500"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Media Asset</span>
          </button>
        }
      />

      {editingId && (
        <form onSubmit={handleSave} className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <input
              type="text"
              required
              placeholder="Title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
            <input
              type="text"
              placeholder="Category"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
            <select
              value={form.mediaType}
              onChange={(e) =>
                setForm({
                  ...form,
                  mediaType: e.target.value as 'image' | 'video' | 'document',
                })
              }
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              <option value="image">Image</option>
              <option value="video">Corporate Documentary (YouTube)</option>
              <option value="document">PDF Document</option>
            </select>
          </div>

          <MediaField
            label="Asset URL or Cloudinary Upload *"
            value={form.url}
            folder="gallery"
            isDocument={form.mediaType !== 'image'}
            onChange={(url, publicId) =>
              setForm({ ...form, url, publicId: publicId !== undefined ? publicId : '' })
            }
          />

          {form.mediaType === 'video' && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <input
                type="text"
                placeholder="YouTube Video ID (e.g., fT5NoRSHkRI)"
                value={form.youtubeId}
                onChange={(e) => setForm({ ...form, youtubeId: e.target.value })}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
              />
              <input
                type="text"
                placeholder="Duration (e.g., 04:18)"
                value={form.duration}
                onChange={(e) => setForm({ ...form, duration: e.target.value })}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
              />
            </div>
          )}

          <textarea
            rows={2}
            placeholder="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 items-center">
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
              className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-sky-700 px-5 py-2 text-xs font-semibold text-white hover:bg-sky-800 dark:bg-sky-600 dark:hover:bg-sky-500"
            >
              Save Asset
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {items.map((item) => (
          <div key={item._id} className="rounded-xl border border-slate-200 bg-white overflow-hidden dark:border-slate-800 dark:bg-slate-900">
            {item.mediaType === 'image' && item.url && (
              <div className="relative h-36 w-full bg-slate-100 dark:bg-slate-950">
                <Image
                  src={item.url}
                  alt={item.title}
                  fill
                  referrerPolicy="no-referrer"
                  className="object-cover"
                />
              </div>
            )}
            <div className="p-4 text-xs">
              <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase text-sky-700 dark:text-sky-400">
                <span>
                  {item.mediaType} · {item.category}
                </span>
                {!item.isPublished && (
                  <span className="border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/50 dark:text-amber-300">
                    Draft
                  </span>
                )}
              </div>
              <div className="mt-1 font-semibold text-slate-900 dark:text-white">{item.title}</div>
              <div className="mt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(item._id);
                    setForm({
                      title: item.title,
                      category: item.category,
                      mediaType: item.mediaType,
                      url: item.url,
                      publicId: item.publicId || '',
                      youtubeId: item.youtubeId || '',
                      duration: item.duration || '',
                      description: item.description || '',
                      order: item.order ?? 0,
                      isPublished: item.isPublished ?? true,
                    });
                  }}
                  className="rounded border border-slate-200 px-2.5 py-1 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(item)}
                  className="rounded border border-red-200 px-2.5 py-1 text-red-700 hover:bg-red-50 dark:border-red-900/60 dark:text-red-400 dark:hover:bg-red-950/60"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Media Asset"
        message={`Delete "${deleteTarget?.title}"?`}
        onConfirm={async () => {
          if (!deleteTarget) return;
          try {
            await apiFetch(`/gallery/${deleteTarget._id}`, { method: 'DELETE' });
            setDeleteTarget(null);
            notify('success', 'Media item deleted.');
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
// MODULE 16: TESTIMONIALS MANAGEMENT
// ============================================================================
interface TestimonialDoc {
  _id: string;
  authorName: string;
  role: string;
  company: string;
  divisionName?: string;
  quote: string;
  rating: number;
  order: number;
  isPublished: boolean;
}

export function TestimonialsModule({ notify }: { notify: NotifyFn }) {
  const [items, setItems] = useState<TestimonialDoc[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<TestimonialDoc | null>(null);
  const [form, setForm] = useState({
    authorName: '',
    role: '',
    company: '',
    divisionName: '',
    quote: '',
    rating: 5,
    order: 0,
    isPublished: true,
  });

  const load = useCallback(() => {
    apiFetch<TestimonialDoc[]>('/testimonials/admin')
      .then((res) => setItems(res.data || []))
      .catch((err) => notify('error', err instanceof Error ? err.message : 'Load failed'));
  }, [notify]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId && editingId !== 'new') {
        await apiFetch(`/testimonials/${editingId}`, { method: 'PUT', body: JSON.stringify(form) });
      } else {
        await apiFetch('/testimonials', { method: 'POST', body: JSON.stringify(form) });
      }
      notify('success', 'Testimonial saved.');
      setEditingId(null);
      load();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Save failed.');
    }
  };

  return (
    <div className="space-y-6">
      <ModuleHeader
        title="Partner Testimonials Management"
        description="Manage global retail buyer and institutional partner endorsements displayed on the About page."
        action={
          <button
            type="button"
            onClick={() => {
              setEditingId('new');
              setForm({
                authorName: '',
                role: '',
                company: '',
                divisionName: '',
                quote: '',
                rating: 5,
                order: items.length,
                isPublished: true,
              });
            }}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-1.5 text-xs font-semibold text-white hover:bg-sky-700 dark:bg-sky-600 dark:hover:bg-sky-500"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Testimonial</span>
          </button>
        }
      />

      {editingId && (
        <form onSubmit={handleSave} className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <input
              type="text"
              required
              placeholder="Author Name"
              value={form.authorName}
              onChange={(e) => setForm({ ...form, authorName: e.target.value })}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
            <input
              type="text"
              required
              placeholder="Role / Title"
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
            <input
              type="text"
              required
              placeholder="Company"
              value={form.company}
              onChange={(e) => setForm({ ...form, company: e.target.value })}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
          </div>
          <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-4">
            <input
              type="text"
              placeholder="Division Name (optional)"
              value={form.divisionName}
              onChange={(e) => setForm({ ...form, divisionName: e.target.value })}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 sm:col-span-2 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
            <select
              value={form.rating}
              onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              {[5, 4, 3, 2, 1].map((r) => (
                <option key={r} value={r}>
                  {r} Star{r > 1 ? 's' : ''}
                </option>
              ))}
            </select>
            <input
              type="number"
              min={0}
              placeholder="Display Order"
              value={form.order}
              onChange={(e) => setForm({ ...form, order: Number(e.target.value) })}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
          </div>
          <textarea
            rows={3}
            required
            placeholder="Partner testimonial quote..."
            value={form.quote}
            onChange={(e) => setForm({ ...form, quote: e.target.value })}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
          />
          <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={form.isPublished}
              onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
            />
            <span>Published on Public Pages</span>
          </label>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditingId(null)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-sky-700 px-5 py-2 text-xs font-semibold text-white hover:bg-sky-800 dark:bg-sky-600 dark:hover:bg-sky-500"
            >
              Save Testimonial
            </button>
          </div>
        </form>
      )}

      <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
        {items.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">No testimonials added yet.</div>
        ) : (
          items.map((t) => (
            <div key={t._id} className="flex items-start justify-between gap-4 p-4 text-xs">
              <div>
                <div className="flex flex-wrap items-center gap-2 font-semibold text-slate-900 dark:text-white">
                  <span>
                    {t.authorName} · <span className="text-slate-500 dark:text-slate-400">{t.role}, {t.company}</span>
                  </span>
                  {t.divisionName && (
                    <span className="border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      {t.divisionName}
                    </span>
                  )}
                  <span className="font-mono text-[10px] text-sky-700 dark:text-sky-400">{t.rating}/5</span>
                  {!t.isPublished && (
                    <span className="border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold uppercase text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/50 dark:text-amber-300">
                      Draft
                    </span>
                  )}
                </div>
                <p className="mt-1 text-slate-600 dark:text-slate-300">&ldquo;{t.quote}&rdquo;</p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(t._id);
                    setForm({
                      authorName: t.authorName,
                      role: t.role,
                      company: t.company,
                      divisionName: t.divisionName || '',
                      quote: t.quote,
                      rating: t.rating ?? 5,
                      order: t.order ?? 0,
                      isPublished: t.isPublished ?? true,
                    });
                  }}
                  className="rounded border border-slate-200 px-2.5 py-1 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(t)}
                  className="rounded border border-red-200 px-2.5 py-1 text-red-700 hover:bg-red-50 dark:border-red-900/60 dark:text-red-400 dark:hover:bg-red-950/60"
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Testimonial"
        message={`Delete testimonial from "${deleteTarget?.authorName}"?`}
        onConfirm={async () => {
          if (!deleteTarget) return;
          try {
            await apiFetch(`/testimonials/${deleteTarget._id}`, { method: 'DELETE' });
            setDeleteTarget(null);
            notify('success', 'Testimonial deleted.');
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
