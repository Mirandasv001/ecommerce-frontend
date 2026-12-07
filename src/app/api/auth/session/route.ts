import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { AUTH_COOKIE_NAME } from '@/types/auth';

/**
 * Clears the session cookie. Writes are performed by the auth Server Actions,
 * which set the JWT directly as an httpOnly cookie on the server.
 */
export async function DELETE() {
  const cookieStore = await cookies();
  cookieStore.delete(AUTH_COOKIE_NAME);
  return NextResponse.json({ success: true });
}
