import { Suspense } from 'react';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import AuthFormPage from '@/components/AuthFormPage';

async function LoginGate() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (session?.user) {
    if (!session.user.emailVerified) {
      redirect('/verify-email');
    }
    redirect('/');
  }

  return <AuthFormPage mode="signin" />;
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-dvh items-center justify-center text-sm text-sky-300/80">
          Loading...
        </div>
      }
    >
      <LoginGate />
    </Suspense>
  );
}
