'use client';

import { Suspense, useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { AlertCircle, ArrowLeft, CheckCircle2, KeyRound, Loader2, RefreshCw, Shield } from 'lucide-react';
import ThemeToggle from '@/components/ThemeToggle';
import { apiFetch, setInMemoryAuthToken } from '@/lib/api-client';

interface SetupStatus {
  dbConfigured: boolean;
  dbConnected: boolean;
  needsSetup: boolean;
  dbError?: string | null;
}

interface AuthResponse {
  token: string;
  admin: {
    id: string;
    name: string;
    email: string;
    role: string;
    designation: string;
  };
}

function AdminLoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const resetToken = searchParams?.get('resetToken') || '';
  const sessionExpired = searchParams?.get('expired') === '1';

  const [status, setStatus] = useState<SetupStatus | null>(null);
  const [loadingStatus, setLoadingStatus] = useState(true);
  const [mode, setMode] = useState<'login' | 'setup' | 'forgot' | 'reset'>(
    resetToken ? 'reset' : 'login'
  );

  // Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState(
    sessionExpired ? 'Your administrator session expired. Please sign in again.' : ''
  );

  const applySetupResponse = useCallback(
    (data: SetupStatus) => {
      setStatus(data);
      if (data.dbConnected && data.needsSetup && !resetToken) {
        setMode('setup');
      } else if (data.dbConnected && !data.needsSetup && !resetToken) {
        setMode((prev) => (prev === 'setup' ? 'login' : prev));
      }
    },
    [resetToken]
  );

  const handleRetryConnection = async () => {
    setLoadingStatus(true);
    try {
      const res = await apiFetch<SetupStatus>('/auth/setup-status');
      applySetupResponse(res.data);
    } catch {
      setStatus({
        dbConfigured: false,
        dbConnected: false,
        needsSetup: false,
        dbError: 'API server unreachable.',
      });
    } finally {
      setLoadingStatus(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    apiFetch<SetupStatus>('/auth/setup-status')
      .then((res) => {
        if (cancelled) return;
        applySetupResponse(res.data);
      })
      .catch(() => {
        if (cancelled) return;
        setStatus({
          dbConfigured: false,
          dbConnected: false,
          needsSetup: false,
          dbError: 'API server unreachable.',
        });
      })
      .finally(() => {
        if (!cancelled) {
          setLoadingStatus(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [applySetupResponse]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    try {
      const res = await apiFetch<AuthResponse>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      if (res.data?.token) {
        setInMemoryAuthToken(res.data.token);
      }
      router.push('/admin');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Sign in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (password.length < 8) {
      setErrorMsg('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await apiFetch<AuthResponse>('/auth/setup', {
        method: 'POST',
        body: JSON.stringify({ name, email, password }),
      });
      if (res.data?.token) {
        setInMemoryAuthToken(res.data.token);
      }
      router.push('/admin');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Setup failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');
    setSubmitting(true);
    try {
      const res = await apiFetch<null>('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      setInfoMsg(
        res.message ||
          'If an account exists for that email, reset instructions have been dispatched.'
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to send reset request.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');
    if (password.length < 8) {
      setErrorMsg('New password must be at least 8 characters.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await apiFetch<null>('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ token: resetToken, newPassword: password }),
      });
      setInfoMsg(res.message || 'Password updated. You may now sign in.');
      setMode('login');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Reset failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center bg-slate-50 px-4 py-12 dark:bg-slate-950">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-6 flex items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Return to Corporate Website</span>
          </Link>
          <ThemeToggle />
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-7 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-3 border-b border-slate-200 pb-5 dark:border-slate-800">
            <Image
              src="/images/apex-logo.png"
              alt="Apex Holdings Limited"
              width={160}
              height={32}
              referrerPolicy="no-referrer"
              className="h-8 w-auto object-contain dark:invert"
            />
          </div>

          {loadingStatus ? (
            <div className="py-12 text-center text-xs text-slate-500 dark:text-slate-400">
              <Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin text-sky-700 dark:text-sky-400" />
              Checking database and administrator status...
            </div>
          ) : status && !status.dbConnected ? (
            <div className="mt-6 space-y-4">
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/50 dark:text-amber-200">
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-amber-400" />
                  <div>
                    <div className="font-semibold">MongoDB Connection Required</div>
                    <p className="mt-1 leading-relaxed text-amber-800 dark:text-amber-300">
                      The Admin CMS requires an active MongoDB database. Configure{' '}
                      <code className="font-mono font-semibold">MONGODB_URI</code> (and{' '}
                      <code className="font-mono font-semibold">JWT_SECRET</code>) in your
                      environment secrets, then restart the server.
                    </p>
                    {status.dbError && (
                      <p className="mt-2 font-mono text-[11px] text-amber-800 dark:text-amber-300">
                        Status: {status.dbError}
                      </p>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => void handleRetryConnection()}
                  className="inline-flex w-full min-h-[42px] items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-700 dark:bg-sky-600 dark:hover:bg-sky-500"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Retry MongoDB Connection</span>
                </button>
                <Link
                  href="/"
                  className="inline-flex w-full min-h-[42px] items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Continue Viewing Public Website
                </Link>
              </div>
            </div>
          ) : (
            <div className="mt-6">
              {mode === 'setup' && (
                <>
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-400">
                    <Shield className="h-4 w-4" />
                    <span>First-Time Setup</span>
                  </div>
                  <h1 className="mt-1.5 font-display text-xl font-bold text-slate-900 dark:text-white">
                    Claim Super Administrator Account
                  </h1>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    No administrator exists in MongoDB yet. Create your initial Super Admin account
                    to automatically initialize all corporate divisions, hero slides, and CMS
                    collections.
                  </p>
                </>
              )}

              {mode === 'login' && (
                <>
                  <h1 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                    Admin CMS Sign In
                  </h1>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                    Authenticate to manage Apex Holdings Limited content, products, inquiries, and
                    analytics tags.
                  </p>
                </>
              )}

              {mode === 'forgot' && (
                <>
                  <h1 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                    Reset Administrator Password
                  </h1>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                    Enter your registered administrator email to receive a password reset link.
                  </p>
                </>
              )}

              {mode === 'reset' && (
                <>
                  <h1 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                    Set New Password
                  </h1>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                    Choose a strong password (minimum 8 characters) for your administrator account.
                  </p>
                </>
              )}

              {errorMsg && (
                <div className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {infoMsg && (
                <div className="mt-4 flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-200">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{infoMsg}</span>
                </div>
              )}

              {mode === 'setup' && (
                <form onSubmit={handleSetup} className="mt-5 space-y-4">
                  <div>
                    <label htmlFor="setup-name" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                      Full Name
                    </label>
                    <input
                      id="setup-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Chief Administrator"
                      className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-sky-600 focus:outline-none focus:ring-1 focus:ring-sky-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
                    />
                  </div>
                  <div>
                    <label htmlFor="setup-email" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                      Administrator Email
                    </label>
                    <input
                      id="setup-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="admin@apexholdings.com"
                      className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-sky-600 focus:outline-none focus:ring-1 focus:ring-sky-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
                    />
                  </div>
                  <div>
                    <label htmlFor="setup-pw" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                      Password (min 8 chars)
                    </label>
                    <input
                      id="setup-pw"
                      type="password"
                      required
                      minLength={8}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-sky-600 focus:outline-none focus:ring-1 focus:ring-sky-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                    />
                  </div>
                  <div>
                    <label htmlFor="setup-pw2" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                      Confirm Password
                    </label>
                    <input
                      id="setup-pw2"
                      type="password"
                      required
                      minLength={8}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-sky-600 focus:outline-none focus:ring-1 focus:ring-sky-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex w-full min-h-[44px] items-center justify-center gap-2 rounded-lg bg-sky-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-800 disabled:opacity-60 dark:bg-sky-600 dark:hover:bg-sky-500"
                  >
                    {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                    <span>Create Super Admin &amp; Seed Database</span>
                  </button>
                </form>
              )}

              {mode === 'login' && (
                <form onSubmit={handleLogin} className="mt-5 space-y-4">
                  <div>
                    <label htmlFor="login-email" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                      Email Address
                    </label>
                    <input
                      id="login-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="admin@apexholdings.com"
                      className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-sky-600 focus:outline-none focus:ring-1 focus:ring-sky-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
                    />
                  </div>
                  <div>
                    <label htmlFor="login-pw" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                      Password
                    </label>
                    <input
                      id="login-pw"
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-sky-600 focus:outline-none focus:ring-1 focus:ring-sky-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                    />
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        setErrorMsg('');
                        setInfoMsg('');
                        setMode('forgot');
                      }}
                      className="text-xs font-medium text-sky-700 hover:underline dark:text-sky-400"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex w-full min-h-[44px] items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-700 disabled:opacity-60 dark:bg-sky-600 dark:hover:bg-sky-500"
                  >
                    {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                    <span>Sign In to Dashboard</span>
                  </button>
                </form>
              )}

              {mode === 'forgot' && (
                <form onSubmit={handleForgot} className="mt-5 space-y-4">
                  <div>
                    <label htmlFor="forgot-email" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                      Administrator Email
                    </label>
                    <input
                      id="forgot-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-sky-600 focus:outline-none focus:ring-1 focus:ring-sky-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex w-full min-h-[44px] items-center justify-center gap-2 rounded-lg bg-sky-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-800 disabled:opacity-60 dark:bg-sky-600 dark:hover:bg-sky-500"
                  >
                    {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                    <span>Send Password Reset Email</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('login')}
                    className="w-full text-center text-xs font-semibold text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                  >
                    Back to Sign In
                  </button>
                </form>
              )}

              {mode === 'reset' && (
                <form onSubmit={handleReset} className="mt-5 space-y-4">
                  <div>
                    <label htmlFor="reset-pw" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                      New Password (min 8 chars)
                    </label>
                    <input
                      id="reset-pw"
                      type="password"
                      required
                      minLength={8}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-sky-600 focus:outline-none focus:ring-1 focus:ring-sky-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex w-full min-h-[44px] items-center justify-center gap-2 rounded-lg bg-sky-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-800 disabled:opacity-60 dark:bg-sky-600 dark:hover:bg-sky-500"
                  >
                    <KeyRound className="h-4 w-4" />
                    <span>Update Password</span>
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50 dark:bg-slate-950" />}>
      <AdminLoginContent />
    </Suspense>
  );
}
