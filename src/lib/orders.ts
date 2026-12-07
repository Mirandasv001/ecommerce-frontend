/**
 * Orders data layer (server-side)
 * Fetches and normalizes the authenticated user's orders from the Laravel API.
 */

import { serverApiFetch } from '@/lib/api';
import type { Order, OrderItem, OrderStatus } from '@/types/order';

type Raw = Record<string, unknown>;

function str(value: unknown, fallback = ''): string {
  if (value === null || value === undefined) return fallback;
  return String(value);
}

function num(value: unknown, fallback = 0): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

const VALID_STATUSES: OrderStatus[] = [
  'pending',
  'processing',
  'paid',
  'shipped',
  'delivered',
  'cancelled',
  'refunded',
  'failed',
];

function normalizeStatus(value: unknown): OrderStatus {
  const status = str(value).toLowerCase().trim();
  if ((VALID_STATUSES as string[]).includes(status)) return status as OrderStatus;
  // Common Laravel/API aliases
  if (status === 'complete' || status === 'completed' || status === 'success') return 'delivered';
  if (status === 'waiting_payment' || status === 'awaiting_payment') return 'pending';
  if (status === 'in_progress' || status === 'in-process') return 'processing';
  if (status === 'canceled') return 'cancelled';
  if (status === 'refunded' || status === 'refund') return 'refunded';
  if (status === 'error' || status === 'payment_failed') return 'failed';
  return 'pending';
}

function normalizeItem(raw: Raw): OrderItem {
  const product = (raw.product ?? null) as Raw | null;
  const unitPrice = num(raw.unit_price ?? raw.unitPrice ?? raw.price);
  const quantity = num(raw.quantity, 1);
  return {
    id: str(raw.id),
    productName: str(raw.product_name ?? raw.name ?? product?.name, 'Producto'),
    productSlug: str(raw.product_slug ?? product?.slug) || undefined,
    imageUrl:
      str(raw.image_url ?? raw.thumbnail) ||
      (Array.isArray(product?.images) && product.images.length > 0
        ? str((product.images[0] as Raw).url ?? product.images[0])
        : '') ||
      undefined,
    quantity,
    unitPrice,
    total: num(raw.total ?? raw.subtotal, unitPrice * quantity),
  };
}

/** Maps a raw API order (snake_case or camelCase) to our Order type. */
export function normalizeOrder(raw: Raw): Order {
  const items = Array.isArray(raw.items)
    ? (raw.items as Raw[]).map(normalizeItem)
    : Array.isArray(raw.order_items)
      ? (raw.order_items as Raw[]).map(normalizeItem)
      : undefined;

  const subtotal = num(raw.subtotal);
  const tax = num(raw.tax ?? raw.tax_amount ?? raw.vat);
  const shipping = num(raw.shipping ?? raw.shipping_amount ?? raw.shipping_cost);
  const total = num(raw.total ?? raw.grand_total, subtotal + tax + shipping);

  return {
    id: str(raw.id),
    number: str(raw.number ?? raw.reference ?? raw.order_number, `#${raw.id}`),
    status: normalizeStatus(raw.status),
    createdAt: str(raw.created_at ?? raw.createdAt),
    paidAt: str(raw.paid_at ?? raw.paidAt) || undefined,
    itemCount:
      num(raw.items_count ?? raw.itemCount) ||
      (items ? items.reduce((sum, item) => sum + item.quantity, 0) : 0),
    subtotal,
    tax,
    shipping,
    total,
    currency: str(raw.currency, 'EUR'),
    items,
  };
}

/** Accepts a plain array or `{ data: [...] }` / paginated envelopes. */
function extractList(json: unknown): Raw[] {
  if (Array.isArray(json)) return json as Raw[];
  if (json && typeof json === 'object') {
    const data = (json as Raw).data;
    if (Array.isArray(data)) return data as Raw[];
  }
  return [];
}

/** Minimal public status payload returned by GET /api/orders/{id}/status. */
export interface OrderStatusResult {
  id: string;
  number: string;
  status: OrderStatus;
  total: number;
  currency: string;
  payment_status: string | null;
  stripe_session_id: string | null;
}

/**
 * Fetches the authoritative status of an order from the public status endpoint.
 * Accepts a numeric order id or a Stripe Checkout Session id.
 */
export async function getOrderStatus(id: string): Promise<OrderStatusResult | null> {
  try {
    const json = await serverApiFetch<OrderStatusResult>(`/orders/${encodeURIComponent(id)}/status`);
    if (!json || typeof json !== 'object' || !('id' in json)) return null;
    return {
      ...json,
      status: normalizeStatus(json.status),
    };
  } catch {
    return null;
  }
}

/**
 * Fetches the authenticated user's orders (GET /orders).
 * Always fresh (`cache: 'no-store'` inside serverApiFetch).
 * Throws the underlying API error — status 401/419 means the session expired.
 */
export async function getUserOrders(token: string): Promise<Order[]> {
  const json = await serverApiFetch<unknown>('/orders', {
    cookies: `auth_token=${token}`,
    headers: { Authorization: `Bearer ${token}` },
  });
  return extractList(json).map(normalizeOrder);
}
