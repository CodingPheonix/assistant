'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { authClient } from '@/lib/auth-client';
import GoogleIcon from './GoogleIcon';

export default function AuthFormPage({ mode }: { mode: 'signin' | 'signup' }) {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isSignUp = mode === 'signup';

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      if (isSignUp) {
        const res = await authClient.signUp.email({
          email: email.trim(),
          password,
          name: name.trim(),
          callbackURL: '/',
        });
        if (res.error) {
          throw new Error(res.error.message || 'Sign up failed');
        }
        router.push('/verify-email');
      } else {
        const res = await authClient.signIn.email({
          email: email.trim(),
          password,
          callbackURL: '/',
        });
        if (res.error) {
          throw new Error(res.error.message || 'Sign in failed');
        }
        router.push('/');
      }
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setGoogleLoading(true);
    setError(null);
    const { error: socialError } = await authClient.signIn.social({
      provider: 'google',
      callbackURL: '/',
    });
    if (socialError) {
      setError(socialError.message || 'Google sign-in failed');
      setGoogleLoading(false);
    }
  };

  return (
    <main className="flex h-dvh w-full flex-col items-center justify-center overflow-hidden px-4 py-4">
      <div className="glass-panel w-full max-w-md rounded-3xl p-5 sm:p-7">
        <div className="mb-4 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 transition hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back
          </Link>
          <span className="text-xs font-semibold tracking-wide text-sky-300">
            NOVA VOICE
          </span>
        </div>

        <h1 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
          {isSignUp ? 'Create your account' : 'Welcome back'}
        </h1>
        <p className="mt-1 text-xs text-slate-400">
          {isSignUp
            ? 'Sign up and verify your email to start talking.'
            : 'Sign in to access your Gemini Voice Assistant.'}
        </p>

        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={googleLoading}
          className="mt-4 flex w-full items-center justify-center gap-2.5 rounded-full border border-slate-700/80 bg-white px-5 py-2.5 text-sm font-semibold text-slate-900 transition hover:bg-slate-100 disabled:opacity-60 cursor-pointer"
        >
          {googleLoading ? (
            <Loader2 className="h-4 w-4 animate-spin text-slate-700" />
          ) : (
            <GoogleIcon />
          )}
          Continue with Google
        </button>

        <div className="my-4 flex items-center gap-3">
          <div className="h-px flex-1 bg-sky-400/15" />
          <span className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
            or with email
          </span>
          <div className="h-px flex-1 bg-sky-400/15" />
        </div>

        {error && (
          <div className="mb-3 rounded-xl border border-red-400/25 bg-red-500/10 px-3 py-2 text-xs text-red-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          {isSignUp && (
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Alex Rivera"
                className="w-full rounded-xl border border-sky-400/20 bg-slate-950/70 px-3.5 py-2 text-sm text-white placeholder-slate-500 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-500/25"
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-300">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-sky-400/20 bg-slate-950/70 px-3.5 py-2 text-sm text-white placeholder-slate-500 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-500/25"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-300">
              Password
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
              className="w-full rounded-xl border border-sky-400/20 bg-slate-950/70 px-3.5 py-2 text-sm text-white placeholder-slate-500 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-500/25"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="glow-primary mt-1 flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-blue-600 to-sky-500 px-6 py-2.5 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-60 cursor-pointer"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            {isSignUp ? 'Create Account & Verify' : 'Sign In'}
          </button>
        </form>

        <p className="mt-4 text-center text-xs text-slate-400">
          {isSignUp ? 'Already have an account? ' : "Don't have an account? "}
          <Link
            href={isSignUp ? '/login' : '/signup'}
            className="font-semibold text-sky-300 hover:text-sky-200"
          >
            {isSignUp ? 'Sign In' : 'Create Account'}
          </Link>
        </p>
      </div>
    </main>
  );
}
