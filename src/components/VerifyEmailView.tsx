'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  CheckCircle2,
  Loader2,
  LogOut,
  Mail,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { authClient } from '@/lib/auth-client';

export default function VerifyEmailView({
  email,
  name,
}: {
  email: string;
  name: string;
}) {
  const router = useRouter();
  const [sending, setSending] = useState(false);
  const [checking, setChecking] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleResend = async () => {
    setSending(true);
    setNotice(null);
    setError(null);
    const { error: sendError } = await authClient.sendVerificationEmail({
      email,
      callbackURL: '/',
    });
    setSending(false);
    if (sendError) {
      setError(sendError.message || 'Could not send verification email.');
      return;
    }
    setNotice('Verification link sent! Check your inbox and spam folder.');
  };

  const handleCheck = async () => {
    setChecking(true);
    setError(null);
    await authClient.getSession({ query: { disableCookieCache: true } });
    router.push('/');
    router.refresh();
    setChecking(false);
  };

  const handleSignOut = async () => {
    await authClient.signOut();
    router.push('/');
    router.refresh();
  };

  return (
    <main className="flex h-dvh w-full items-center justify-center overflow-hidden px-4 py-4">
      <div className="glass-panel w-full max-w-md rounded-3xl p-6 sm:p-8 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-sky-400/25 bg-sky-500/10 text-sky-400 shadow-[0_0_30px_rgba(56,189,248,0.25)]">
          <Mail className="h-6 w-6" />
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/25 bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-300">
          <ShieldCheck className="h-3.5 w-3.5" />
          Email Verification Required
        </span>

        <h1 className="mt-3 text-2xl font-bold tracking-tight text-white">
          Verify your email, {name.split(' ')[0] || 'friend'}!
        </h1>
        <p className="mt-2 text-xs leading-relaxed text-slate-300 sm:text-sm">
          We sent a verification link to{' '}
          <span className="font-semibold text-sky-300">{email}</span>. Verify
          your email before accessing the app.
        </p>

        {notice && (
          <div className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-emerald-400/25 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{notice}</span>
          </div>
        )}

        {error && (
          <div className="mt-4 rounded-xl border border-red-400/25 bg-red-500/10 px-3 py-2 text-xs text-red-300">
            {error}
          </div>
        )}

        <div className="mt-5 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={handleCheck}
            disabled={checking}
            className="glow-primary flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-blue-600 to-sky-500 px-6 py-3 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-60 cursor-pointer"
          >
            {checking ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
            I&apos;ve Verified — Continue
          </button>

          <button
            type="button"
            onClick={handleResend}
            disabled={sending}
            className="flex w-full items-center justify-center gap-2 rounded-full border border-sky-400/25 bg-slate-900/70 px-6 py-2.5 text-sm font-medium text-sky-200 transition hover:bg-slate-800/80 disabled:opacity-60 cursor-pointer"
          >
            {sending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Mail className="h-4 w-4" />
            )}
            Resend Verification Email
          </button>

          <button
            type="button"
            onClick={handleSignOut}
            className="mt-1 inline-flex items-center justify-center gap-1.5 text-xs font-medium text-slate-400 transition hover:text-white cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign out or switch account
          </button>
        </div>
      </div>
    </main>
  );
}
