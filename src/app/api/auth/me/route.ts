import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { serverApiFetch } from '@/lib/api';
import { AUTH_COOKIE_NAME, type User } from '@/types/auth';

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;

    if (!token) {
      return NextResponse.json({ user: null }, { status: 401 });
    }

    const response = await serverApiFetch<{ usuario: User }>('/me', {
      headers: { Authorization: `Bearer ${token}` },
    });

    return NextResponse.json({ user: response.usuario ?? null });
  } catch {
    return NextResponse.json({ user: null }, { status: 401 });
  }
}
