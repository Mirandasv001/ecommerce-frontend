/**
 * Order Type Definitions
 * Types for checkout mutations and purchase history.
 */

export type OrderStatus =
  | 'pending'
  | 'processing'
  | 'paid'
  | 'shipped'
  | 'delivered'
  | 'cancelled'
  | 'refunded'
  | 'failed';

export interface OrderItem {
  id: string;
  productName: string;
  productSlug?: string;
  imageUrl?: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface ShippingAddress {
  firstName: string;
  lastName: string;
  company?: string;
  address1: string;
  address2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  phone?: string;
}

/** Payload sent to the Laravel API by `createOrderAction`. */
export interface CreateOrderPayload {
  items: Array<{
    productId: string;
    variantId?: string;
    name: string;
    quantity: number;
    unitPrice: number;
  }>;
  email: string;
  phone: string;
  shipping: ShippingAddress;
  shippingMethod: string;
  paymentMethod: string;
  notes?: string;
  subtotal: number;
  tax: number;
  shippingCost: number;
  total: number;
  /** URLs the API may forward to Stripe Checkout. */
  successUrl?: string;
  cancelUrl?: string;
}

/** Normalized order shown in /historial. */
export interface Order {
  id: string;
  number: string;
  status: OrderStatus;
  createdAt: string;
  paidAt?: string;
  itemCount: number;
  subtotal: number;
  tax: number;
  shipping: number;
  total: number;
  currency: string;
  items?: OrderItem[];
}

/** Raw API response for POST /checkout (tolerant to snake_case/camelCase). */
export interface CreateOrderResponse {
  order?: { id?: string | number; [key: string]: unknown };
  id?: string | number;
  checkoutUrl?: string;
  checkout_url?: string;
  stripeUrl?: string;
  stripe_url?: string;
  url?: string;
  session?: { url?: string; checkout_url?: string };
  data?: unknown;
  [key: string]: unknown;
}
