'use client';

import { useEffect, useState } from 'react';
import {
  Activity,
  Briefcase,
  Building2,
  Layers,
  Loader2,
  Mail,
  Package,
  RefreshCw,
} from 'lucide-react';
import { apiFetch } from '@/lib/api-client';
import { ModuleHeader } from './AdminUI';

interface AnalyticsPayload {
  counts: {
    divisions: number;
    subsidiaries: number;
    products: number;
    publishedProducts: number;
    heroSlides: number;
    openCareers: number;
    jobApplications: number;
    teamMembers: number;
    galleryItems: number;
    testimonials: number;
    totalInquiries: number;
  };
  inquiriesByStatus: { status: string; count: number }[];
  inquiriesTimeline: { date: string; count: number }[];
  recentInquiries: {
    _id: string;
    fullName: string;
    companyName?: string;
    interestedDivision?: string;
    status: string;
    createdAt: string;
  }[];
  recentActivities: {
    _id: string;
    adminName: string;
    action: string;
    module: string;
    summary: string;
    createdAt: string;
  }[];
}

export default function OverviewModule({
  onNavigate,
}: {
  onNavigate: (moduleId: string) => void;
}) {
  const [data, setData] = useState<AnalyticsPayload | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchAnalytics = () => {
    setLoading(true);
    apiFetch<AnalyticsPayload>('/analytics')
      .then((res) => setData(res.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    let active = true;
    apiFetch<AnalyticsPayload>('/analytics')
      .then((res) => {
        if (active) setData(res.data);
      })
      .catch(() => {
        if (active) setData(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading && !data) {
    return (
      <div className="flex items-center justify-center py-20 text-xs text-slate-500 dark:text-slate-400">
        <Loader2 className="mr-2 h-4 w-4 animate-spin text-sky-700 dark:text-sky-400" />
        Loading live MongoDB metrics...
      </div>
    );
  }

  const counts = data?.counts;
  const maxTimeline = Math.max(
    1,
    ...(data?.inquiriesTimeline?.map((d) => d.count) || [1])
  );
  const totalStatusCount = Math.max(
    1,
    ...(data?.inquiriesByStatus?.reduce((acc, s) => acc + s.count, 0)
      ? [data.inquiriesByStatus.reduce((acc, s) => acc + s.count, 0)]
      : [1])
  );

  return (
    <div className="space-y-6">
      <ModuleHeader
        title="Executive CMS Overview"
        description="Real-time metrics aggregated directly from MongoDB corporate collections."
        action={
          <button
            type="button"
            onClick={fetchAnalytics}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        }
      />

      {/* Real KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => onNavigate('inquiries')}
          className="rounded-xl border border-slate-200 bg-white p-5 text-left transition-colors hover:border-sky-600/60 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-sky-500/60"
        >
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Total Inquiries</span>
            <Mail className="h-4 w-4 text-sky-700 dark:text-sky-400" />
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums dark:text-white">
            {counts?.totalInquiries ?? 0}
          </div>
          <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">B2B corporate submissions</div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('divisions')}
          className="rounded-xl border border-slate-200 bg-white p-5 text-left transition-colors hover:border-sky-600/60 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-sky-500/60"
        >
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Divisions &amp; Units</span>
            <Building2 className="h-4 w-4 text-sky-700 dark:text-sky-400" />
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums dark:text-white">
            {counts?.divisions ?? 0} / {counts?.subsidiaries ?? 0}
          </div>
          <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">Divisions · Subsidiaries</div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('products')}
          className="rounded-xl border border-slate-200 bg-white p-5 text-left transition-colors hover:border-sky-600/60 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-sky-500/60"
        >
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Published Products</span>
            <Package className="h-4 w-4 text-sky-700 dark:text-sky-400" />
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums dark:text-white">
            {counts?.publishedProducts ?? 0}{' '}
            <span className="text-sm font-normal text-slate-400 dark:text-slate-500">
              / {counts?.products ?? 0}
            </span>
          </div>
          <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">Active B2B catalog lines</div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('careers')}
          className="rounded-xl border border-slate-200 bg-white p-5 text-left transition-colors hover:border-sky-600/60 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-sky-500/60"
        >
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Career Applications</span>
            <Briefcase className="h-4 w-4 text-sky-700 dark:text-sky-400" />
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums dark:text-white">
            {counts?.jobApplications ?? 0}
          </div>
          <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            {counts?.openCareers ?? 0} open job listings
          </div>
        </button>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* 14-Day Inquiry Volume Timeline */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              14-Day Inquiry Submission Volume
            </h3>
            <Layers className="h-4 w-4 text-slate-400 dark:text-slate-500" />
          </div>
          {data?.inquiriesTimeline && data.inquiriesTimeline.length > 0 ? (
            <div className="mt-6 flex h-40 items-end gap-2 border-b border-slate-200 pb-2 dark:border-slate-800">
              {data.inquiriesTimeline.map((pt) => {
                const heightPct = Math.max(8, Math.round((pt.count / maxTimeline) * 100));
                return (
                  <div
                    key={pt.date}
                    className="flex flex-1 flex-col items-center justify-end gap-1.5"
                    title={`${pt.date}: ${pt.count} inquiries`}
                  >
                    <span className="font-mono text-[10px] font-semibold text-slate-700 tabular-nums dark:text-slate-300">
                      {pt.count}
                    </span>
                    <div
                      className="w-full max-w-[32px] rounded-t-md bg-sky-700 dark:bg-sky-500"
                      style={{ height: `${heightPct}%` }}
                    />
                    <span className="font-mono text-[10px] text-slate-400 dark:text-slate-500 truncate max-w-full">
                      {pt.date.slice(5)}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="mt-6 flex h-40 items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
              No inquiries recorded in the last 14 days yet.
            </div>
          )}
        </div>

        {/* Status Breakdown */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 lg:col-span-5">
          <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
            Inquiry Pipeline Breakdown
          </h3>
          {data?.inquiriesByStatus && data.inquiriesByStatus.length > 0 ? (
            <div className="mt-5 space-y-3.5">
              {data.inquiriesByStatus.map((row) => {
                const pct = Math.round((row.count / totalStatusCount) * 100);
                return (
                  <div key={row.status}>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-700 dark:text-slate-300">{row.status}</span>
                      <span className="font-mono text-slate-600 tabular-nums dark:text-slate-400">
                        {row.count} ({pct}%)
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className="h-full bg-slate-900 dark:bg-sky-500"
                        style={{ width: `${Math.max(4, pct)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="mt-6 flex h-36 items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
              No inquiry pipeline records yet.
            </div>
          )}
        </div>
      </div>

      {/* Recent Inquiries & Activity Log */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 lg:col-span-6">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              Latest Corporate Inquiries
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('inquiries')}
              className="text-xs font-semibold text-sky-700 hover:underline dark:text-sky-400"
            >
              Manage All
            </button>
          </div>
          {data?.recentInquiries?.length ? (
            <div className="mt-4 divide-y divide-slate-200 dark:divide-slate-800">
              {data.recentInquiries.map((inq) => (
                <div key={inq._id} className="flex items-center justify-between gap-3 py-3 text-xs">
                  <div className="min-w-0">
                    <div className="font-semibold text-slate-900 truncate dark:text-white">{inq.fullName}</div>
                    <div className="text-slate-500 truncate dark:text-slate-400">
                      {inq.companyName || inq.interestedDivision || 'Corporate Inquiry'}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="inline-block border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      {inq.status}
                    </span>
                    <div className="mt-0.5 font-mono text-[10px] text-slate-400 dark:text-slate-500">
                      {new Date(inq.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">No inquiries submitted yet.</p>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 lg:col-span-6">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              Recent Admin Activity
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('logs')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:underline dark:text-sky-400"
            >
              <Activity className="h-3.5 w-3.5" />
              <span>Audit Log</span>
            </button>
          </div>
          {data?.recentActivities?.length ? (
            <div className="mt-4 divide-y divide-slate-200 dark:divide-slate-800">
              {data.recentActivities.map((act) => (
                <div key={act._id} className="py-3 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-900 dark:text-white">{act.summary}</span>
                    <span className="font-mono text-[10px] text-slate-400 dark:text-slate-500 shrink-0">
                      {new Date(act.createdAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    {act.adminName} · {act.module} ({act.action})
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">No activity logs recorded yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
