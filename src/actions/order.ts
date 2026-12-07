'use server';

import { cookies } from 'next/headers';
import { revalidatePath, revalidateTag } from 'next/cache';
import { serverApiFetch } from '@/lib/api';
import { CATALOG_TAGS } from '@/lib/catalog';
import { AUTH_COOKIE_NAME } from '@/types/auth';
import type { CreateOrderPayload, CreateOrderResponse } from '@/types/order';

export interface CreateOrderActionResult {
  success: boolean;
  error?: string;
  /** Stripe Checkout Session URL, when the API returns one. */
  stripeUrl?: string;
  orderId?: string;
  /** True when the session expired and the user must log in again. */
  unauthenticated?: boolean;
}

/**
 * Extracts the Stripe redirect URL from the API response.
 * Tolerates the common shapes Laravel/Stripe packages return:
 * `checkout_url`, `checkoutUrl`, `session.url`, `stripe_url`, etc.
 */
function extractStripeUrl(data: unknown): string | undefined {
  if (!data || typeof data !== 'object') return undefined;
  const obj = data as Record<string, unknown>;

  // Nested objects first (session/data/payment envelopes)
  for (const key of ['session', 'data', 'payment', 'checkout']) {
    const nested = obj[key];
    if (nested && typeof nested === 'object') {
      const nestedUrl = extractStripeUrl(nested);
      if (nestedUrl) return nestedUrl;
    }
  }

  const candidates = [
    obj.stripe_url,
    obj.checkout_url,
    obj.stripeUrl,
    obj.checkoutUrl,
    obj.payment_url,
    obj.paymentUrl,
    obj.redirect_url,
    obj.redirectUrl,
    obj.url,
  ];

  for (const candidate of candidates) {
    if (
      typeof candidate === 'string' &&
      (candidate.startsWith('https://') || candidate.startsWith('http://'))
    ) {
      return candidate;
    }
  }

  return undefined;
}

/**
 * Server Action: create an order (checkout mutation).
 *
 * - Reads the session token from the `httpOnly` cookie on the server — it is
 *   never exposed to the browser or to client-side JavaScript.
 * - POSTs the cart payload to the Laravel API (`POST /checkout`), which creates
 *   the order and the Stripe Checkout Session.
 * - On success, invalidates the purchase-history cache with
 *   `revalidatePath('/historial')`.
 * - Returns `stripeUrl` when the client must redirect to Stripe; otherwise the
 *   caller redirects to `/historial`.
 */
export async function createOrderAction(
  payload: CreateOrderPayload
): Promise<CreateOrderActionResult> {
  // --- Guards -------------------------------------------------------------
  if (!payload || !Array.isArray(payload.items) || payload.items.length === 0) {
    return { success: false, error: 'El carrito está vacío.' };
  }

  if (!payload.email || !payload.shipping?.address1 || !payload.shipping?.postalCode) {
    return { success: false, error: 'Faltan datos de contacto o de envío.' };
  }

  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;

  if (!token) {
    return {
      success: false,
      error: 'Tu sesión ha expirado. Inicia sesión para finalizar la compra.',
      unauthenticated: true,
    };
  }

  // --- Call the backend ---------------------------------------------------
  try {
    const response = await serverApiFetch<CreateOrderResponse>('/checkout', {
      method: 'POST',
      body: JSON.stringify(payload),
      // Sanctum: Bearer token; the cookie is forwarded too for SPA-mode APIs.
      cookies: `auth_token=${token}`,
      headers: { Authorization: `Bearer ${token}` },
    });

    // Checkout decrements stock: invalidate cached catalog data so the next
    // render of listings/detail shows fresh availability.
    revalidateTag(CATALOG_TAGS.products, { expire: 0 });
    revalidateTag(CATALOG_TAGS.categories, { expire: 0 });
    // Invalidate the cached purchase history for the next render.
    revalidatePath('/historial');
    revalidatePath('/products');

    const stripeUrl = extractStripeUrl(response);
    const orderId = response.order?.id ?? response.id;

    return {
      success: true,
      stripeUrl,
      orderId: orderId !== undefined ? String(orderId) : undefined,
    };
  } catch (error) {
    const apiError = error as Error & { status?: number };

    // Session expired / invalid token → send the user back to login.
    if (apiError.status === 401 || apiError.status === 419) {
      return {
        success: false,
        error: 'Tu sesión ha expirado. Inicia sesión para finalizar la compra.',
        unauthenticated: true,
      };
    }

    if (apiError.status === 422 || apiError.status === 400) {
      return { success: false, error: apiError.message || 'Datos de la orden inválidos.' };
    }

    if (apiError.status === 409) {
      return {
        success: false,
        error: 'Stock insuficiente para uno de los productos. Revisa tu carrito.',
      };
    }

    return {
      success: false,
      error:
        apiError.message ||
        'No se pudo procesar el pedido. Inténtalo de nuevo en unos minutos.',
    };
  }
}
