import { Suspense } from 'react';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import UnauthenticatedHome from '@/components/UnauthenticatedHome';
import VerifiedVoiceShell from '@/components/VerifiedVoiceShell';

async function AuthorizedHome() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return <UnauthenticatedHome />;
  }

  if (!session.user.emailVerified) {
    redirect('/verify-email');
  }

  const useLiveKit = process.env.USE_LIVEKIT === 'true';

  return (
    <VerifiedVoiceShell
      useLiveKit={useLiveKit}
      userName={session.user.name}
      userEmail={session.user.email}
    />
  );
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <div className="flex h-dvh items-center justify-center text-sm text-sky-300/80">
          Loading Nova Voice...
        </div>
      }
    >
      <AuthorizedHome />
    </Suspense>
  );
}
