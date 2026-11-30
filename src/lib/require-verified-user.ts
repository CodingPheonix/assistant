import { headers } from 'next/headers';
import { NextResponse } from 'next/server';
import { auth } from './auth';

export async function requireVerifiedUser() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return {
      errorResponse: NextResponse.json(
        { error: 'Authentication required.' },
        { status: 401 }
      ),
    };
  }

  if (!session.user.emailVerified) {
    return {
      errorResponse: NextResponse.json(
        { error: 'Email verification required before accessing this feature.' },
        { status: 403 }
      ),
    };
  }

  return { user: session.user };
}
