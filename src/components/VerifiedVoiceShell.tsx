'use client';

import { useRouter } from 'next/navigation';
import { CheckCircle2, LogOut } from 'lucide-react';
import { authClient } from '@/lib/auth-client';
import VoiceAgent from './VoiceAgent';

export default function VerifiedVoiceShell({
  useLiveKit,
  userName,
  userEmail,
}: {
  useLiveKit: boolean;
  userName: string;
  userEmail: string;
}) {
  const router = useRouter();

  const handleSignOut = async () => {
    await authClient.signOut();
    router.push('/');
    router.refresh();
  };

  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden">
      <header className="mx-auto flex w-full max-w-6xl shrink-0 items-center justify-between px-4 py-3 sm:px-6 sm:py-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-sky-400 text-xs font-bold text-white shadow-[0_0_20px_rgba(56,189,248,0.5)]">
            NV
          </span>
          <div>
            <p className="text-sm font-semibold text-white">Nova Voice</p>
            <p className="text-[11px] text-sky-300/80">
              {useLiveKit ? 'LiveKit Realtime' : 'Gemini Live Direct'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="hidden items-center gap-2 rounded-full border border-sky-400/20 bg-slate-900/70 px-3 py-1.5 text-xs text-slate-200 sm:flex">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
            <span className="max-w-[160px] truncate font-medium">
              {userName || userEmail}
            </span>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            className="flex items-center gap-1.5 rounded-full border border-sky-400/20 bg-slate-900/60 px-3.5 py-1.5 text-xs font-medium text-slate-300 transition hover:border-sky-400/40 hover:text-white cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign out</span>
          </button>
        </div>
      </header>

      <main className="flex min-h-0 flex-1 items-center justify-center px-4 pb-4 sm:px-6 sm:pb-6">
        <VoiceAgent useLiveKit={useLiveKit} userName={userName} />
      </main>
    </div>
  );
}
