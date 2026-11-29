'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  Download,
  Edit3,
  ExternalLink,
  Eye,
  Loader2,
  Plus,
  Save,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { CAREER_CATEGORIES } from '@/lib/apex-data';
import { API_BASE, apiFetch, getInMemoryAuthToken } from '@/lib/api-client';
import type { DynamicWebsiteSettings } from '@/lib/public-data';
import { ConfirmDialog, ModuleHeader } from './AdminUI';

type NotifyFn = (type: 'success' | 'error', text: string) => void;

// ============================================================================
// MODULE 11: CONTACT PAGE SETTINGS MANAGEMENT
// ============================================================================
export function ContactPageModule({ notify }: { notify: NotifyFn }) {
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
      notify('success', 'Contact directory & map configuration saved.');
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
        title="Contact Page & Office Directory"
        description="Manage head office address, phone numbers, corporate email channels, Google Map embed URL, and social links."
        action={
          <button
            type="submit"
            disabled={saving}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-sky-700 px-5 py-1.5 text-xs font-semibold text-white hover:bg-sky-800 dark:bg-sky-600 dark:hover:bg-sky-500"
          >
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            <span>Save Contact Config</span>
          </button>
        }
      />

      <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Section Headline</label>
            <input
              type="text"
              value={settings.contactTitle}
              onChange={(e) => setSettings({ ...settings, contactTitle: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Office Hours</label>
            <input
              type="text"
              value={settings.workingHours}
              onChange={(e) => setSettings({ ...settings, workingHours: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Contact Intro Description</label>
          <textarea
            rows={2}
            value={settings.contactDescription}
            onChange={(e) => setSettings({ ...settings, contactDescription: e.target.value })}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Headquarters Address</label>
          <input
            type="text"
            value={settings.officeAddress}
            onChange={(e) => setSettings({ ...settings, officeAddress: e.target.value })}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Telephone Numbers (one per line)
            </label>
            <textarea
              rows={3}
              value={(settings.phones || []).join('\n')}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  phones: e.target.value
                    .split('\n')
                    .map((s) => s.trim())
                    .filter(Boolean),
                })
              }
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Official Emails (one per line)
            </label>
            <textarea
              rows={3}
              value={(settings.emails || []).join('\n')}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  emails: e.target.value
                    .split('\n')
                    .map((s) => s.trim())
                    .filter(Boolean),
                })
              }
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Google Maps Embed URL</label>
          <input
            type="url"
            value={settings.mapEmbedUrl || ''}
            onChange={(e) => setSettings({ ...settings, mapEmbedUrl: e.target.value })}
            placeholder="https://www.google.com/maps?q=...&output=embed"
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">LinkedIn URL</label>
            <input
              type="url"
              value={settings.socialLinks?.linkedin || ''}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  socialLinks: { ...settings.socialLinks, linkedin: e.target.value },
                })
              }
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Facebook URL</label>
            <input
              type="url"
              value={settings.socialLinks?.facebook || ''}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  socialLinks: { ...settings.socialLinks, facebook: e.target.value },
                })
              }
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Instagram URL</label>
            <input
              type="url"
              value={settings.socialLinks?.instagram || ''}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  socialLinks: { ...settings.socialLinks, instagram: e.target.value },
                })
              }
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>
        </div>
      </div>
    </form>
  );
}

// ============================================================================
// MODULE 12: CONTACT INQUIRIES MANAGEMENT
// ============================================================================
interface InquiryDoc {
  _id: string;
  fullName: string;
  companyName: string;
  email: string;
  phone: string;
  country: string;
  inquiryType: string;
  interestedDivision: string;
  interestedProduct: string;
  subject: string;
  message: string;
  attachmentUrl?: string;
  attachmentName?: string;
  status: 'New' | 'In Progress' | 'Contacted' | 'Completed' | 'Rejected';
  adminNotes: string;
  createdAt: string;
}

const INQUIRY_STATUSES: InquiryDoc['status'][] = [
  'New',
  'In Progress',
  'Contacted',
  'Completed',
  'Rejected',
];

export function InquiriesModule({ notify }: { notify: NotifyFn }) {
  const [items, setItems] = useState<InquiryDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selected, setSelected] = useState<InquiryDoc | null>(null);
  const [editStatus, setEditStatus] = useState<InquiryDoc['status']>('New');
  const [editNotes, setEditNotes] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<InquiryDoc | null>(null);

  const load = useCallback(() => {
    const qs = new URLSearchParams({
      page: String(page),
      limit: '20',
      status: statusFilter,
    });
    if (search.trim()) qs.set('search', search.trim());
    if (fromDate) qs.set('from', fromDate);
    if (toDate) qs.set('to', toDate);

    apiFetch<InquiryDoc[]>(`/inquiries?${qs.toString()}`)
      .then((res) => {
        setItems(res.data || []);
        setTotalPages(res.pagination?.totalPages || 1);
      })
      .catch((err) => notify('error', err instanceof Error ? err.message : 'Load failed'))
      .finally(() => setLoading(false));
  }, [page, statusFilter, search, fromDate, toDate, notify]);

  useEffect(() => {
    let active = true;
    const qs = new URLSearchParams({
      page: String(page),
      limit: '20',
      status: statusFilter,
    });
    if (search.trim()) qs.set('search', search.trim());
    if (fromDate) qs.set('from', fromDate);
    if (toDate) qs.set('to', toDate);

    apiFetch<InquiryDoc[]>(`/inquiries?${qs.toString()}`)
      .then((res) => {
        if (!active) return;
        setItems(res.data || []);
        setTotalPages(res.pagination?.totalPages || 1);
      })
      .catch((err) => {
        if (active) notify('error', err instanceof Error ? err.message : 'Load failed');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [page, statusFilter, search, fromDate, toDate, notify]);

  const handleExportCsv = async () => {
    try {
      const qs = new URLSearchParams({ status: statusFilter });
      if (search.trim()) qs.set('search', search.trim());
      if (fromDate) qs.set('from', fromDate);
      if (toDate) qs.set('to', toDate);

      const token = getInMemoryAuthToken();
      const res = await fetch(`${API_BASE}/inquiries/export/csv?${qs.toString()}`, {
        credentials: 'include',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) throw new Error('Failed to export CSV');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `apex-inquiries-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      notify('success', 'CSV export downloaded.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Export failed.');
    }
  };

  const handleUpdateSelected = async () => {
    if (!selected) return;
    try {
      await apiFetch(`/inquiries/${selected._id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: editStatus, adminNotes: editNotes }),
      });
      notify('success', 'Inquiry status & internal notes saved.');
      setSelected(null);
      load();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Update failed.');
    }
  };

  return (
    <div className="space-y-6">
      <ModuleHeader
        title="Corporate & Buyer Inquiries"
        description="Search, filter by date or pipeline status, review attachments, add internal CRM notes, and export CSV."
        action={
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export CSV</span>
          </button>
        }
      />

      {/* Filter Bar */}
      <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-12 dark:border-slate-800 dark:bg-slate-900">
        <div className="relative sm:col-span-4">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search name, company, email, division..."
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-8 pr-3 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
          />
        </div>
        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="sm:col-span-3 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        >
          <option value="All">All Statuses</option>
          {INQUIRY_STATUSES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
        <input
          type="date"
          aria-label="From date"
          value={fromDate}
          onChange={(e) => setFromDate(e.target.value)}
          className="sm:col-span-2 rounded-lg border border-slate-300 bg-white px-2.5 py-2 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        />
        <input
          type="date"
          aria-label="To date"
          value={toDate}
          onChange={(e) => setToDate(e.target.value)}
          className="sm:col-span-2 rounded-lg border border-slate-300 bg-white px-2.5 py-2 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        />
        <button
          type="button"
          onClick={() => {
            setSearch('');
            setStatusFilter('All');
            setFromDate('');
            setToDate('');
            setPage(1);
          }}
          className="sm:col-span-1 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          Reset
        </button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
            <tr>
              <th className="px-4 py-3 font-semibold">Sender / Company</th>
              <th className="px-4 py-3 font-semibold">Division &amp; Type</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold">Date</th>
              <th className="px-4 py-3 text-right font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {loading ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-500 dark:text-slate-400">
                  Loading inquiries...
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-500 dark:text-slate-400">
                  No inquiries match the active filter.
                </td>
              </tr>
            ) : (
              items.map((inq) => (
                <tr key={inq._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <td className="px-4 py-3">
                    <div className="font-semibold text-slate-900 dark:text-white">{inq.fullName}</div>
                    <div className="text-slate-500 dark:text-slate-400">
                      {inq.companyName || inq.email}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-800 dark:text-slate-200">
                      {inq.interestedDivision || 'General'}
                    </div>
                    <div className="text-slate-500 dark:text-slate-400">{inq.inquiryType}</div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-block border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                      {inq.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-slate-500 tabular-nums dark:text-slate-400">
                    {new Date(inq.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setSelected(inq);
                          setEditStatus(inq.status);
                          setEditNotes(inq.adminNotes || '');
                        }}
                        className="inline-flex items-center gap-1 rounded border border-slate-200 px-2.5 py-1 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>Inspect</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(inq)}
                        className="rounded border border-red-200 p-1 text-red-700 hover:bg-red-50 dark:border-red-900/60 dark:text-red-400 dark:hover:bg-red-950/60"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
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

      {/* Detail Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 dark:bg-slate-950/75">
          <div className="w-full max-w-2xl rounded-xl border border-slate-200 bg-white p-6 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-start justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
              <div>
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  {selected.subject || selected.inquiryType}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {selected.fullName} ({selected.email}) · {selected.companyName} · {selected.country}
                </p>
              </div>
              <button type="button" onClick={() => setSelected(null)}>
                <X className="h-4 w-4 text-slate-500 dark:text-slate-400" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 p-3.5 rounded-lg border border-slate-200 text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
              <div>
                <strong>Division:</strong> {selected.interestedDivision || '—'}
              </div>
              <div>
                <strong>Product / Unit:</strong> {selected.interestedProduct || '—'}
              </div>
              <div>
                <strong>Phone:</strong> {selected.phone || '—'}
              </div>
              <div>
                <strong>Received:</strong> {new Date(selected.createdAt).toLocaleString()}
              </div>
            </div>

            <div>
              <h4 className="text-xs font-semibold text-slate-700 dark:text-slate-300">Message Brief</h4>
              <p className="mt-1 whitespace-pre-wrap rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
                {selected.message}
              </p>
            </div>

            {selected.attachmentUrl ? (
              <a
                href={selected.attachmentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 hover:underline dark:text-sky-400"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Download Attachment ({selected.attachmentName || 'File'})</span>
              </a>
            ) : selected.attachmentName ? (
              <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/50 dark:text-amber-200">
                Attachment recorded: <strong>{selected.attachmentName}</strong> (external download URL unavailable — configure <code className="font-mono">CLOUDINARY_*</code> env vars to host uploaded files).
              </p>
            ) : null}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 border-t border-slate-200 pt-4 dark:border-slate-800">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Pipeline Status</label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as InquiryDoc['status'])}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                >
                  {INQUIRY_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Internal Admin Notes</label>
                <textarea
                  rows={2}
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Close
              </button>
              <button
                type="button"
                onClick={handleUpdateSelected}
                className="rounded-lg bg-sky-700 px-5 py-2 text-xs font-semibold text-white hover:bg-sky-800 dark:bg-sky-600 dark:hover:bg-sky-500"
              >
                Save Status &amp; Notes
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Inquiry"
        message={`Permanently delete inquiry from "${deleteTarget?.fullName}"?`}
        onConfirm={async () => {
          if (!deleteTarget) return;
          await apiFetch(`/inquiries/${deleteTarget._id}`, { method: 'DELETE' });
          setDeleteTarget(null);
          notify('success', 'Inquiry deleted.');
          load();
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

// ============================================================================
// MODULE 13: CAREER MANAGEMENT (JOBS + APPLICATIONS)
// ============================================================================
interface CareerJobDoc {
  _id: string;
  title: string;
  department: string;
  employmentType: 'Full-Time' | 'Part-Time' | 'Contract' | 'Internship';
  location: string;
  description: string;
  requirements: string[];
  deadline?: string | null;
  status: 'open' | 'closed' | 'draft';
  isPublished: boolean;
}

interface ApplicationDoc {
  _id: string;
  candidateName: string;
  candidateEmail: string;
  phone: string;
  gender: string;
  category: string;
  resumeUrl?: string;
  resumeOriginalName?: string;
  coverNote?: string;
  status: 'new' | 'reviewing' | 'shortlisted' | 'interviewed' | 'rejected' | 'hired';
  adminNotes: string;
  careerId?: { title: string; department: string } | null;
  createdAt: string;
}

export function CareersModule({ notify }: { notify: NotifyFn }) {
  const [subTab, setSubTab] = useState<'jobs' | 'applications'>('jobs');
  const [jobs, setJobs] = useState<CareerJobDoc[]>([]);
  const [apps, setApps] = useState<ApplicationDoc[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteJobTarget, setDeleteJobTarget] = useState<CareerJobDoc | null>(null);
  const [deleteAppTarget, setDeleteAppTarget] = useState<ApplicationDoc | null>(null);
  const [selectedApp, setSelectedApp] = useState<ApplicationDoc | null>(null);
  const [appNotes, setAppNotes] = useState('');
  const [appStatus, setAppStatus] = useState<ApplicationDoc['status']>('new');
  const [form, setForm] = useState({
    title: '',
    department: CAREER_CATEGORIES[5] as string,
    employmentType: 'Full-Time' as CareerJobDoc['employmentType'],
    location: 'Dhaka, Bangladesh',
    description: '',
    requirementsText: '',
    deadline: '',
    status: 'open' as CareerJobDoc['status'],
    isPublished: true,
  });

  const load = useCallback(() => {
    Promise.all([
      apiFetch<CareerJobDoc[]>('/career/admin'),
      apiFetch<ApplicationDoc[]>('/career/applications/admin'),
    ])
      .then(([jRes, aRes]) => {
        setJobs(jRes.data || []);
        setApps(aRes.data || []);
      })
      .catch((err) => notify('error', err instanceof Error ? err.message : 'Load failed'));
  }, [notify]);

  useEffect(() => {
    load();
  }, [load]);

  const saveJob = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        title: form.title,
        department: form.department,
        employmentType: form.employmentType,
        location: form.location,
        description: form.description,
        requirements: form.requirementsText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        deadline: form.deadline || null,
        status: form.status,
        isPublished: form.isPublished,
      };
      if (editingId && editingId !== 'new') {
        await apiFetch(`/career/${editingId}`, { method: 'PUT', body: JSON.stringify(payload) });
      } else {
        await apiFetch('/career', { method: 'POST', body: JSON.stringify(payload) });
      }
      notify('success', 'Job listing saved.');
      setEditingId(null);
      load();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Save failed.');
    }
  };

  const updateAppStatus = async (id: string, status: string, adminNotes?: string) => {
    try {
      await apiFetch(`/career/applications/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(adminNotes !== undefined ? { status, adminNotes } : { status }),
      });
      notify('success', 'Applicant record updated.');
      setSelectedApp(null);
      load();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Update failed.');
    }
  };

  return (
    <div className="space-y-6">
      <ModuleHeader
        title="Careers & Candidate Recruitment"
        description="Publish open roles across divisions and review submitted candidate CVs."
        action={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSubTab('jobs')}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold ${
                subTab === 'jobs'
                  ? 'bg-slate-900 text-white dark:bg-sky-600'
                  : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              Job Postings ({jobs.length})
            </button>
            <button
              type="button"
              onClick={() => setSubTab('applications')}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold ${
                subTab === 'applications'
                  ? 'bg-slate-900 text-white dark:bg-sky-600'
                  : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              Applications ({apps.length})
            </button>
            {subTab === 'jobs' && (
              <button
                type="button"
                onClick={() => {
                  setEditingId('new');
                  setForm({
                    title: '',
                    department: CAREER_CATEGORIES[5],
                    employmentType: 'Full-Time',
                    location: 'Dhaka, Bangladesh',
                    description: '',
                    requirementsText: '',
                    deadline: '',
                    status: 'open',
                    isPublished: true,
                  });
                }}
                className="inline-flex items-center gap-1 rounded-lg bg-sky-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-sky-800 dark:bg-sky-600 dark:hover:bg-sky-500"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Post Job</span>
              </button>
            )}
          </div>
        }
      />

      {subTab === 'jobs' ? (
        <div className="space-y-4">
          {editingId && (
            <form onSubmit={saveJob} className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 dark:border-slate-800 dark:bg-slate-900">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <input
                  type="text"
                  required
                  placeholder="Job Title"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
                />
                <select
                  value={form.department}
                  onChange={(e) => setForm({ ...form, department: e.target.value })}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                >
                  {CAREER_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  placeholder="Location"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
                />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <select
                  value={form.employmentType}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      employmentType: e.target.value as CareerJobDoc['employmentType'],
                    })
                  }
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                >
                  <option value="Full-Time">Full-Time</option>
                  <option value="Part-Time">Part-Time</option>
                  <option value="Contract">Contract</option>
                  <option value="Internship">Internship</option>
                </select>
                <select
                  value={form.status}
                  onChange={(e) =>
                    setForm({ ...form, status: e.target.value as CareerJobDoc['status'] })
                  }
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                >
                  <option value="open">Open</option>
                  <option value="closed">Closed</option>
                  <option value="draft">Draft</option>
                </select>
                <input
                  type="date"
                  value={form.deadline}
                  onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>
              <textarea
                rows={3}
                required
                placeholder="Role Description (min 10 chars)"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
              />
              <textarea
                rows={2}
                placeholder="Requirements (one per line)"
                value={form.requirementsText}
                onChange={(e) => setForm({ ...form, requirementsText: e.target.value })}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
              />
              <div className="flex flex-wrap items-center justify-between gap-4">
                <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={form.isPublished}
                    onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
                  />
                  <span>Published on Careers Page</span>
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
                    Save Listing
                  </button>
                </div>
              </div>
            </form>
          )}

          <div className="rounded-xl border border-slate-200 bg-white divide-y divide-slate-200 dark:border-slate-800 dark:bg-slate-900 dark:divide-slate-800">
            {jobs.map((job) => (
              <div key={job._id} className="flex items-center justify-between gap-4 p-4 text-xs">
                <div>
                  <div className="font-semibold text-slate-900 dark:text-white">{job.title}</div>
                  <div className="text-slate-500 dark:text-slate-400">
                    {job.department} · {job.employmentType} · {job.location} ·{' '}
                    <span className="uppercase">{job.status}</span>
                    {!job.isPublished ? ' · Unpublished' : ''}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(job._id);
                      setForm({
                        title: job.title,
                        department: job.department,
                        employmentType: job.employmentType,
                        location: job.location,
                        description: job.description,
                        requirementsText: (job.requirements || []).join('\n'),
                        deadline: job.deadline ? job.deadline.slice(0, 10) : '',
                        status: job.status,
                        isPublished: job.isPublished ?? true,
                      });
                    }}
                    className="rounded border border-slate-200 px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteJobTarget(job)}
                    className="rounded border border-red-200 px-2.5 py-1.5 text-red-700 hover:bg-red-50 dark:border-red-900/60 dark:text-red-400 dark:hover:bg-red-950/60"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3 font-semibold">Candidate</th>
                <th className="px-4 py-3 font-semibold">Department / Role</th>
                <th className="px-4 py-3 font-semibold">Resume</th>
                <th className="px-4 py-3 font-semibold">Stage</th>
                <th className="px-4 py-3 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {apps.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-slate-500 dark:text-slate-400">
                    No applications received yet.
                  </td>
                </tr>
              ) : (
                apps.map((app) => (
                  <tr key={app._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900 dark:text-white">{app.candidateName}</div>
                      <div className="text-slate-500 dark:text-slate-400">
                        {app.candidateEmail} {app.phone ? `· ${app.phone}` : ''}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-800 dark:text-slate-200">
                      <div>{app.careerId?.title || app.category}</div>
                      <div className="text-slate-500 dark:text-slate-400">{app.category}</div>
                    </td>
                    <td className="px-4 py-3">
                      {app.resumeUrl ? (
                        <a
                          href={app.resumeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-semibold text-sky-700 hover:underline dark:text-sky-400"
                        >
                          {app.resumeOriginalName || 'Download CV'}
                        </a>
                      ) : app.resumeOriginalName ? (
                        <span className="text-amber-700 dark:text-amber-300" title="Configure CLOUDINARY_* to store file binary externally">
                          {app.resumeOriginalName} (metadata only)
                        </span>
                      ) : (
                        <span className="text-slate-400 dark:text-slate-500">No file</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={app.status}
                        onChange={(e) => updateAppStatus(app._id, e.target.value)}
                        className="rounded border border-slate-300 bg-white px-2 py-1 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                      >
                        <option value="new">New</option>
                        <option value="reviewing">Reviewing</option>
                        <option value="shortlisted">Shortlisted</option>
                        <option value="interviewed">Interviewed</option>
                        <option value="hired">Hired</option>
                        <option value="rejected">Rejected</option>
                      </select>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedApp(app);
                            setAppStatus(app.status);
                            setAppNotes(app.adminNotes || '');
                          }}
                          className="inline-flex items-center gap-1 rounded border border-slate-200 px-2 py-1 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>Notes</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteAppTarget(app)}
                          className="rounded border border-red-200 p-1 text-red-700 hover:bg-red-50 dark:border-red-900/60 dark:text-red-400 dark:hover:bg-red-950/60"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {selectedApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 dark:bg-slate-950/75">
          <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-xl space-y-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-start justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
              <div>
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  {selectedApp.candidateName}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {selectedApp.candidateEmail} · {selectedApp.category} ({selectedApp.gender})
                </p>
              </div>
              <button type="button" onClick={() => setSelectedApp(null)}>
                <X className="h-4 w-4 text-slate-500 dark:text-slate-400" />
              </button>
            </div>
            {selectedApp.coverNote && (
              <div>
                <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">Cover Note</div>
                <p className="mt-1 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
                  {selectedApp.coverNote}
                </p>
              </div>
            )}
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Stage</label>
              <select
                value={appStatus}
                onChange={(e) => setAppStatus(e.target.value as ApplicationDoc['status'])}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                <option value="new">New</option>
                <option value="reviewing">Reviewing</option>
                <option value="shortlisted">Shortlisted</option>
                <option value="interviewed">Interviewed</option>
                <option value="hired">Hired</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">HR Review Notes</label>
              <textarea
                rows={3}
                value={appNotes}
                onChange={(e) => setAppNotes(e.target.value)}
                placeholder="Interview feedback, salary expectation, notice period..."
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelectedApp(null)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => updateAppStatus(selectedApp._id, appStatus, appNotes)}
                className="rounded-lg bg-sky-700 px-5 py-2 text-xs font-semibold text-white hover:bg-sky-800 dark:bg-sky-600 dark:hover:bg-sky-500"
              >
                Save Review
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteJobTarget)}
        title="Delete Job Posting"
        message={`Delete job posting "${deleteJobTarget?.title}"?`}
        onConfirm={async () => {
          if (!deleteJobTarget) return;
          try {
            await apiFetch(`/career/${deleteJobTarget._id}`, { method: 'DELETE' });
            notify('success', 'Job deleted.');
            setDeleteJobTarget(null);
            load();
          } catch (err) {
            notify('error', err instanceof Error ? err.message : 'Delete failed.');
          }
        }}
        onCancel={() => setDeleteJobTarget(null)}
      />

      <ConfirmDialog
        open={Boolean(deleteAppTarget)}
        title="Delete Application"
        message={`Remove application from "${deleteAppTarget?.candidateName}"?`}
        onConfirm={async () => {
          if (!deleteAppTarget) return;
          try {
            await apiFetch(`/career/applications/${deleteAppTarget._id}`, { method: 'DELETE' });
            notify('success', 'Application removed.');
            setDeleteAppTarget(null);
            load();
          } catch (err) {
            notify('error', err instanceof Error ? err.message : 'Delete failed.');
          }
        }}
        onCancel={() => setDeleteAppTarget(null)}
      />
    </div>
  );
}
