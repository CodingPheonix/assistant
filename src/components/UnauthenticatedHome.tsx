'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Loader2, Sparkles, UserPlus } from 'lucide-react';
import { authClient } from '@/lib/auth-client';
import AuraVisualizer from './AuraVisualizer';
import GoogleIcon from './GoogleIcon';

export default function UnauthenticatedHome() {
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    setGoogleLoading(true);
    await authClient.signIn.social({
      provider: 'google',
      callbackURL: '/',
    });
    setGoogleLoading(false);
  };

  return (
    <main className="flex h-dvh w-full flex-col items-center justify-between overflow-hidden px-4 py-5 sm:px-6 sm:py-8">
      {/* Compact Brand Header */}
      <header className="flex w-full max-w-5xl items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-sky-400 text-xs font-bold text-white shadow-[0_0_20px_rgba(56,189,248,0.5)]">
            NV
          </span>
          <span className="text-sm font-semibold tracking-tight text-white">
            Nova Voice
          </span>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/25 bg-sky-500/10 px-3 py-1 text-[11px] font-semibold tracking-wide text-sky-300">
          <Sparkles className="h-3 w-3" />
          GEMINI LIVE AI
        </span>
      </header>

      {/* Center Hero & Orb */}
      <section className="flex flex-col items-center text-center">
        <h1 className="text-3xl font-bold tracking-tight text-white sm:text-5xl">
          Speech{' '}
          <span className="bg-gradient-to-r from-sky-300 via-blue-400 to-cyan-300 bg-clip-text text-transparent">
            Intelligence
          </span>
        </h1>
        <p className="mt-2 max-w-sm text-xs leading-relaxed text-slate-300/90 sm:text-sm">
          Real-time, expressive voice conversations. Sign in to unlock your
          assistant.
        </p>

        <div className="my-4 h-44 w-44 sm:my-6 sm:h-64 sm:w-64">
          <AuraVisualizer variant="orb" state="idle" />
        </div>
      </section>

      {/* Action Buttons Only */}
      <footer className="flex w-full max-w-sm flex-col gap-2.5 pb-1">
        <div className="grid grid-cols-2 gap-2.5">
          <Link
            href="/login"
            className="glow-primary flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-blue-600 to-sky-500 px-4 py-3 text-sm font-semibold text-white transition hover:brightness-110"
          >
            <span>Sign In</span>
            <ArrowRight className="h-4 w-4" />
          </Link>

          <Link
            href="/signup"
            className="flex items-center justify-center gap-2 rounded-full border border-sky-400/25 bg-[#0A1836]/85 px-4 py-3 text-sm font-semibold text-sky-100 transition hover:border-sky-400/50 hover:bg-[#0D2148]"
          >
            <UserPlus className="h-4 w-4" />
            <span>Sign Up</span>
          </Link>
        </div>

        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={googleLoading}
          className="flex w-full items-center justify-center gap-2.5 rounded-full border border-slate-700/80 bg-white px-5 py-3 text-sm font-semibold text-slate-900 transition hover:bg-slate-100 disabled:opacity-60 cursor-pointer"
        >
          {googleLoading ? (
            <Loader2 className="h-4 w-4 animate-spin text-slate-700" />
          ) : (
            <GoogleIcon />
          )}
          Continue with Google
        </button>
      </footer>
    </main>
  );
}
