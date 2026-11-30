import { Suspense } from 'react';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import AuthFormPage from '@/components/AuthFormPage';

async function SignupGate() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (session?.user) {
    if (!session.user.emailVerified) {
      redirect('/verify-email');
    }
    redirect('/');
  }

  return <AuthFormPage mode="signup" />;
}

export default function SignupPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-dvh items-center justify-center text-sm text-sky-300/80">
          Loading...
        </div>
      }
    >
      <SignupGate />
    </Suspense>
  );
}
