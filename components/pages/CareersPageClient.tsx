'use client';

import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Briefcase,
  CheckCircle2,
  Loader2,
  MapPin,
  Upload,
} from 'lucide-react';
import PublicPageShell from '@/components/PublicPageShell';
import { CAREER_CATEGORIES } from '@/lib/apex-data';
import { apiFetch } from '@/lib/api-client';
import { trackEvent } from '@/lib/tracking';

interface CareerPosting {
  _id: string;
  title: string;
  slug: string;
  department: string;
  employmentType: string;
  location: string;
  description: string;
  requirements: string[];
  deadline?: string | null;
}

export default function CareersPageClient() {
  const [jobs, setJobs] = useState<CareerPosting[]>([]);
  const [loading, setLoading] = useState(true);
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [selectedJob, setSelectedJob] = useState<CareerPosting | null>(null);

  // Application Form State
  const [candidateName, setCandidateName] = useState('');
  const [candidateEmail, setCandidateEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [gender, setGender] = useState<'Male' | 'Female'>('Male');
  const [category, setCategory] = useState<string>(CAREER_CATEGORIES[5]);
  const [coverNote, setCoverNote] = useState('');
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    let active = true;
    const qs = departmentFilter ? `?department=${encodeURIComponent(departmentFilter)}` : '';
    apiFetch<CareerPosting[]>(`/career${qs}`)
      .then((res) => {
        if (!active) return;
        setJobs(res.data || []);
      })
      .catch(() => {
        if (active) setJobs([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [departmentFilter]);

  const handleSelectRole = (job: CareerPosting) => {
    setSelectedJob(job);
    if (job.department) setCategory(job.department);
    setSubmitted(false);
    const formEl = document.getElementById('apply-form');
    if (formEl) formEl.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (candidateName.trim().length < 2) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(candidateEmail.trim())) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (!resumeFile) {
      setErrorMsg('Please upload your CV / resume (PDF or DOCX).');
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('candidateName', candidateName.trim());
      formData.append('candidateEmail', candidateEmail.trim());
      formData.append('phone', phone.trim());
      formData.append('gender', gender);
      formData.append('category', category);
      if (selectedJob?._id) formData.append('careerId', selectedJob._id);
      if (coverNote.trim()) formData.append('coverNote', coverNote.trim());
      formData.append('resume', resumeFile);
      formData.append('resumeOriginalName', resumeFile.name);

      await apiFetch('/career/apply', {
        method: 'POST',
        body: formData,
        isFormData: true,
      });

      trackEvent('career_application', {
        category,
        job_title: selectedJob?.title || 'General Talent Pool',
      });
      setSubmitted(true);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to submit application right now.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PublicPageShell>
      {/* Header */}
      <section className="border-b border-slate-200 bg-white py-16 dark:border-slate-800 dark:bg-slate-950">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-400">
            <Briefcase className="h-4 w-4" />
            <span>Careers &amp; Talent Acquisition</span>
          </div>
          <h1 className="mt-2 max-w-3xl font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-5xl">
            Build Your Career Across Apex Holdings Enterprises
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
            The people across our factories and offices have driven our growth since 1980. Explore
            current openings or submit your profile to our central Human Resources portal.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="border-b border-slate-200 bg-slate-50 py-14 sm:py-16 dark:border-slate-800 dark:bg-slate-900/50">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
            {/* Open Roles List */}
            <div className="lg:col-span-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                  Open Positions
                </h2>
                <select
                  aria-label="Filter jobs by department"
                  value={departmentFilter}
                  onChange={(e) => setDepartmentFilter(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:border-sky-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                >
                  <option value="">All Departments</option>
                  {CAREER_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              {loading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="h-40 animate-pulse rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
                    />
                  ))}
                </div>
              ) : jobs.length === 0 ? (
                <div className="rounded-xl border border-slate-200 bg-white p-8 dark:border-slate-800 dark:bg-slate-900">
                  <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                    General Talent Pool Open
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    No active listings match that department filter right now, but our HR team
                    continuously reviews resumes across all 14 functional divisions. Submit your CV
                    using the application portal.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {jobs.map((job) => {
                    const isSelected = selectedJob?._id === job._id;
                    return (
                      <article
                        key={job._id}
                        className={`rounded-xl border p-6 transition-colors ${
                          isSelected
                            ? 'border-sky-600 bg-white dark:border-sky-500 dark:bg-slate-900'
                            : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                          <span className="font-semibold text-sky-700 dark:text-sky-400">{job.department}</span>
                          <span>{job.employmentType}</span>
                        </div>
                        <h3 className="mt-1.5 font-display text-lg font-semibold text-slate-900 dark:text-white">
                          {job.title}
                        </h3>
                        <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                          <MapPin className="h-3.5 w-3.5" />
                          <span>{job.location}</span>
                        </p>
                        <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                          {job.description}
                        </p>

                        {job.requirements?.length > 0 && (
                          <ul className="mt-3 list-disc pl-4 space-y-1 text-xs text-slate-600 dark:text-slate-300">
                            {job.requirements.map((req) => (
                              <li key={req}>{req}</li>
                            ))}
                          </ul>
                        )}

                        <div className="mt-5 flex items-center justify-between border-t border-slate-200 pt-4 dark:border-slate-800">
                          <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                            {job.deadline
                              ? `Deadline: ${new Date(job.deadline).toLocaleDateString()}`
                              : 'Open until filled'}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleSelectRole(job)}
                            className="inline-flex min-h-[38px] items-center rounded-lg bg-slate-900 px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-sky-700 dark:bg-sky-600 dark:hover:bg-sky-500 whitespace-nowrap shrink-0"
                          >
                            Apply for This Role
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Application Form */}
            <div id="apply-form" className="lg:col-span-6">
              <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                  {selectedJob ? `Apply: ${selectedJob.title}` : 'Submit Resume / General Application'}
                </h2>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                  {selectedJob
                    ? `${selectedJob.department} · ${selectedJob.location}`
                    : 'Your profile is routed directly to our Group HR Recruitment Database.'}
                </p>

                {selectedJob && (
                  <button
                    type="button"
                    onClick={() => setSelectedJob(null)}
                    className="mt-2 text-xs font-semibold text-sky-700 hover:underline dark:text-sky-400"
                  >
                    Switch to General Talent Pool Application
                  </button>
                )}

                {submitted ? (
                  <div className="mt-6 rounded-lg border border-slate-200 bg-slate-50 p-6 dark:border-slate-800 dark:bg-slate-950">
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700 dark:text-emerald-400" />
                      <div>
                        <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                          Application Submitted
                        </h3>
                        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                          Thank you, {candidateName}. Your CV has been recorded under{' '}
                          <span className="font-medium text-slate-900 dark:text-white">{category}</span>.
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setSubmitted(false);
                            setResumeFile(null);
                            setCoverNote('');
                          }}
                          className="mt-4 inline-flex min-h-[40px] items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                        >
                          Submit Another Profile
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
                    {errorMsg && (
                      <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300">
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>{errorMsg}</span>
                      </div>
                    )}

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="career-name"
                          className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                        >
                          Full Name *
                        </label>
                        <input
                          id="career-name"
                          type="text"
                          value={candidateName}
                          onChange={(e) => setCandidateName(e.target.value)}
                          placeholder="Your full name"
                          className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-sky-600 focus:outline-none focus:ring-1 focus:ring-sky-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="career-email"
                          className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                        >
                          Email Address *
                        </label>
                        <input
                          id="career-email"
                          type="email"
                          value={candidateEmail}
                          onChange={(e) => setCandidateEmail(e.target.value)}
                          placeholder="you@example.com"
                          className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-sky-600 focus:outline-none focus:ring-1 focus:ring-sky-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="career-phone"
                          className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                        >
                          Phone Number
                        </label>
                        <input
                          id="career-phone"
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+880 1XXX-XXXXXX"
                          className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-sky-600 focus:outline-none focus:ring-1 focus:ring-sky-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="career-cat"
                          className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                        >
                          Department / Category *
                        </label>
                        <select
                          id="career-cat"
                          value={category}
                          onChange={(e) => setCategory(e.target.value)}
                          className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-sky-600 focus:outline-none focus:ring-1 focus:ring-sky-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                        >
                          {CAREER_CATEGORIES.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">Gender</span>
                      <div className="mt-1.5 flex items-center gap-2 max-w-xs">
                        {(['Male', 'Female'] as const).map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setGender(opt)}
                            className={`flex-1 min-h-[40px] rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                              gender === opt
                                ? 'border-slate-900 bg-slate-900 text-white dark:border-sky-600 dark:bg-sky-600'
                                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-800'
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="career-note"
                        className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                      >
                        Brief Cover Note
                      </label>
                      <textarea
                        id="career-note"
                        rows={3}
                        value={coverNote}
                        onChange={(e) => setCoverNote(e.target.value)}
                        placeholder="Summarize years of experience, factory unit expertise, or notice period..."
                        className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-sky-600 focus:outline-none focus:ring-1 focus:ring-sky-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="career-cv"
                        className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                      >
                        Attach CV / Resume (PDF, DOC, DOCX) *
                      </label>
                      <label
                        htmlFor="career-cv"
                        className="mt-1.5 flex min-h-[54px] cursor-pointer items-center justify-between gap-3 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-xs text-slate-600 hover:border-sky-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-400 dark:hover:border-sky-500"
                      >
                        <span className="inline-flex items-center gap-2 truncate">
                          <Upload className="h-4 w-4 shrink-0 text-slate-500 dark:text-slate-400" />
                          <span className="truncate">
                            {resumeFile?.name || 'Choose CV / Resume file from device'}
                          </span>
                        </span>
                        <span className="font-semibold text-sky-700 dark:text-sky-400 whitespace-nowrap">Browse</span>
                        <input
                          id="career-cv"
                          type="file"
                          accept=".pdf,.doc,.docx"
                          className="sr-only"
                          onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
                        />
                      </label>
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-slate-900 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-sky-700 disabled:opacity-60 dark:bg-sky-600 dark:hover:bg-sky-500"
                    >
                      {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                      <span>{submitting ? 'Submitting...' : 'Submit Application'}</span>
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </PublicPageShell>
  );
}
