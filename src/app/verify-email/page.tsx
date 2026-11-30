import { Suspense } from 'react';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import VerifyEmailView from '@/components/VerifyEmailView';

async function VerifyGate() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect('/login');
  }

  if (session.user.emailVerified) {
    redirect('/');
  }

  return (
    <VerifyEmailView
      email={session.user.email}
      name={session.user.name}
    />
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-dvh items-center justify-center text-sm text-sky-300/80">
          Checking verification...
        </div>
      }
    >
      <VerifyGate />
    </Suspense>
  );
}
