import { NextResponse } from 'next/server';

/**
 * Newsletter subscription proxy. Forwards to the backend when a subscribe
 * endpoint is configured via NEWSLETTER_SUBSCRIBE_URL; otherwise reports that
 * the feature is not configured instead of silently failing.
 */
export async function POST(request: Request) {
  let email: unknown;
  try {
    ({ email } = (await request.json()) as { email?: unknown });
  } catch {
    return NextResponse.json({ error: 'Cuerpo inválido' }, { status: 400 });
  }

  if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: 'Email inválido' }, { status: 400 });
  }

  const endpoint = process.env.NEWSLETTER_SUBSCRIBE_URL;
  if (!endpoint) {
    return NextResponse.json(
      { error: 'La suscripción a la newsletter no está configurada en el servidor.' },
      { status: 501 }
    );
  }

  try {
    const upstream = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ email }),
      cache: 'no-store',
    });

    if (!upstream.ok) {
      return NextResponse.json(
        { error: 'No se pudo completar la suscripción. Inténtalo de nuevo.' },
        { status: 502 }
      );
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: 'No se pudo conectar con el servicio de newsletter.' },
      { status: 502 }
    );
  }
}
