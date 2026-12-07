/**
 * Catalog API Layer
 * Server-side data fetching for the product catalog against the Laravel API.
 * Uses native fetch with ISR (revalidate) for Web Vitals-friendly caching.
 */

import type { Category, PaginatedResponse, Product, ProductImage, ProductVariant } from '@/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api';

/**
 * During `next build` the backend may be offline. Instead of failing the whole
 * build while prerendering, return safe fallbacks so ISR can refresh later.
 */
const IS_BUILD_PHASE = process.env.NEXT_PHASE === 'phase-production-build';

export class CatalogError extends Error {
  status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = 'CatalogError';
    this.status = status;
  }
}

interface FetchApiOptions {
  /** ISR window in seconds (default 60). */
  revalidate?: number;
  /** Cache tags so Server Actions can invalidate data on demand. */
  tags?: string[];
  /** Fallback payload returned only during the production build phase. */
  fallback?: unknown;
}

/** Cache tags shared with the checkout Server Action. */
export const CATALOG_TAGS = {
  products: 'products',
  categories: 'categories',
} as const;

/**
 * Native fetch wrapper for the catalog API (Server Components only).
 * Throws CatalogError on network/HTTP failures so error.tsx can catch them.
 */
async function fetchApi<T>(
  endpoint: string,
  { revalidate = 60, tags, fallback }: FetchApiOptions = {}
): Promise<T> {
  const url = endpoint.startsWith('http') ? endpoint : `${API_URL}${endpoint}`;

  let response: Response;
  try {
    response = await fetch(url, {
      headers: { Accept: 'application/json' },
      // ISR: cache for 60s, revalidate in the background → better TTFB/LCP.
      next: { revalidate, ...(tags ? { tags } : {}) },
    });
  } catch (error) {
    if (IS_BUILD_PHASE && fallback !== undefined) return fallback as T;
    throw new CatalogError(
      `No se pudo conectar con la API: ${error instanceof Error ? error.message : 'error de red'}`
    );
  }

  if (!response.ok) {
    if (IS_BUILD_PHASE && fallback !== undefined) return fallback as T;
    throw new CatalogError(
      `La API respondió con ${response.status} en ${endpoint}`,
      response.status
    );
  }

  return (await response.json()) as T;
}

/* ------------------------------------------------------------------ */
/* Normalizers: tolerate snake_case (Laravel) or camelCase payloads    */
/* ------------------------------------------------------------------ */

type Raw = Record<string, unknown>;

function str(value: unknown, fallback = ''): string {
  if (value === null || value === undefined) return fallback;
  return String(value);
}

function num(value: unknown, fallback = 0): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function bool(value: unknown, fallback = false): boolean {
  if (typeof value === 'boolean') return value;
  if (value === 'true' || value === 1 || value === '1') return true;
  if (value === 'false' || value === 0 || value === '0') return false;
  return fallback;
}

function normalizeImage(raw: unknown, index: number, productName: string): ProductImage {
  if (typeof raw === 'string') {
    return {
      id: `${index}-${raw}`,
      url: raw,
      alt: productName,
      position: index,
      isPrimary: index === 0,
    };
  }
  const img = raw as Raw;
  const url = str(img.url ?? img.image_url ?? img.path ?? img.original_url);
  return {
    id: str(img.id, `${index}-${url}`),
    url,
    alt: str(img.alt ?? img.description, productName),
    position: num(img.position, index),
    isPrimary: bool(img.is_primary ?? img.isPrimary, index === 0),
  };
}

function normalizeVariant(raw: Raw, productId: string): ProductVariant {
  const attributesRaw = (raw.attributes ?? {}) as Raw | Raw[];
  const attributes: Record<string, string> = Array.isArray(attributesRaw)
    ? attributesRaw.reduce<Record<string, string>>((acc, item) => {
        const entry = item as Raw;
        acc[str(entry.name)] = str(entry.value);
        return acc;
      }, {})
    : Object.entries(attributesRaw).reduce<Record<string, string>>((acc, [key, value]) => {
        acc[key] = str(value);
        return acc;
      }, {});

  return {
    id: str(raw.id),
    productId,
    name: str(raw.name, str(raw.sku)),
    sku: str(raw.sku),
    price: num(raw.price),
    compareAtPrice: raw.compare_at_price ?? raw.compareAtPrice
      ? num(raw.compare_at_price ?? raw.compareAtPrice)
      : undefined,
    stock: num(raw.stock ?? raw.quantity),
    attributes,
    images: Array.isArray(raw.images)
      ? (raw.images as unknown[]).map((img, i) => normalizeImage(img, i, str(raw.name)))
      : [],
  };
}

/**
 * Maps a raw API product (snake_case or camelCase) to our Product type.
 */
export function normalizeProduct(raw: Raw): Product {
  const name = str(raw.name, 'Producto sin nombre');

  const images = Array.isArray(raw.images)
    ? (raw.images as unknown[]).map((img, i) => normalizeImage(img, i, name))
    : [];

  // Some APIs return a single `image` string instead of an images array.
  if (images.length === 0 && typeof raw.image === 'string' && raw.image) {
    images.push(normalizeImage(raw.image, 0, name));
  }

  const catRaw = (raw.category ?? null) as Raw | null;
  const categoryId = str(raw.category_id ?? raw.categoryId ?? catRaw?.id);
  const category: Category = catRaw
    ? {
        id: str(catRaw.id, categoryId),
        name: str(catRaw.name, 'Sin categoría'),
        slug: str(catRaw.slug),
        description: catRaw.description ? str(catRaw.description) : undefined,
        image: catRaw.image ? str(catRaw.image) : undefined,
        isActive: bool(catRaw.is_active ?? catRaw.isActive, true),
      }
    : {
        id: categoryId,
        name: 'Sin categoría',
        slug: 'sin-categoria',
        isActive: true,
      };

  const attributes = Array.isArray(raw.attributes)
    ? (raw.attributes as Raw[]).map((attr) => ({
        id: str(attr.id),
        name: str(attr.name),
        value: str(attr.value),
      }))
    : [];

  const variants = Array.isArray(raw.variants)
    ? (raw.variants as Raw[]).map((v) => normalizeVariant(v, str(raw.id)))
    : [];

  const compareAt = raw.compare_at_price ?? raw.compareAtPrice ?? raw.original_price ?? null;

  return {
    id: str(raw.id),
    name,
    slug: str(raw.slug, str(raw.id)),
    description: str(raw.description),
    shortDescription: str(raw.short_description ?? raw.shortDescription) || undefined,
    price: num(raw.price),
    compareAtPrice: compareAt !== null && num(compareAt) > 0 ? num(compareAt) : undefined,
    images,
    category,
    categoryId: category.id,
    sku: str(raw.sku, `SKU-${raw.id}`),
    stock: num(raw.stock ?? raw.quantity),
    isActive: bool(raw.is_active ?? raw.isActive, true),
    isFeatured: bool(raw.is_featured ?? raw.isFeatured, false),
    rating: raw.rating !== undefined ? num(raw.rating) : undefined,
    reviewsCount:
      raw.reviews_count !== undefined || raw.reviewsCount !== undefined
        ? num(raw.reviews_count ?? raw.reviewsCount)
        : undefined,
    attributes,
    variants: variants.length > 0 ? variants : undefined,
    createdAt: str(raw.created_at ?? raw.createdAt),
    updatedAt: str(raw.updated_at ?? raw.updatedAt),
  };
}

/** Accepts: plain array, `{ data: [...] }` or Laravel paginated `{ data, meta }`. */
function extractList(json: unknown): Raw[] {
  if (Array.isArray(json)) return json as Raw[];
  if (json && typeof json === 'object') {
    const data = (json as Raw).data;
    if (Array.isArray(data)) return data as Raw[];
  }
  return [];
}

/** Accepts: `{ data: {...} }` envelope or a bare object. */
function extractItem(json: unknown): Raw | null {
  if (json && typeof json === 'object') {
    const obj = json as Raw;
    if (obj.data && typeof obj.data === 'object' && !Array.isArray(obj.data)) {
      return obj.data as Raw;
    }
    return obj;
  }
  return null;
}

function extractMeta(json: unknown): PaginatedResponse<Product>['meta'] | null {
  if (!json || typeof json !== 'object') return null;
  const meta = (json as Raw).meta as Raw | undefined;
  if (!meta) return null;
  return {
    currentPage: num(meta.current_page ?? meta.currentPage, 1),
    lastPage: num(meta.last_page ?? meta.lastPage, 1),
    perPage: num(meta.per_page ?? meta.perPage, 15),
    total: num(meta.total),
    from: num(meta.from),
    to: num(meta.to),
  };
}

/* ------------------------------------------------------------------ */
/* Public catalog functions                                            */
/* ------------------------------------------------------------------ */

export interface GetProductsParams {
  search?: string;
  /** Category slug. */
  category?: string;
  /** Category id (alternative to slug). */
  categoryId?: string;
  /** Product slug (used for detail lookups). */
  slug?: string;
  featured?: boolean;
  page?: number;
  perPage?: number;
}

export interface ProductsResult {
  products: Product[];
  meta: PaginatedResponse<Product>['meta'] | null;
}

export async function getProducts(params: GetProductsParams = {}): Promise<ProductsResult> {
  const query = new URLSearchParams();
  if (params.search) query.set('search', params.search);
  if (params.category) query.set('category', params.category);
  if (params.categoryId) query.set('category_id', params.categoryId);
  if (params.slug) query.set('slug', params.slug);
  if (params.featured) query.set('featured', '1');
  if (params.page) query.set('page', String(params.page));
  if (params.perPage) query.set('per_page', String(params.perPage));

  const qs = query.toString();
  const json = await fetchApi<unknown>(`/products${qs ? `?${qs}` : ''}`, {
    revalidate: 60,
    tags: [CATALOG_TAGS.products],
    fallback: { data: [] },
  });

  const products = extractList(json).map(normalizeProduct);
  return { products, meta: extractMeta(json) };
}

/** Featured products for the homepage (ISR 60s). */
export async function getFeaturedProducts(limit = 8): Promise<Product[]> {
  const { products } = await getProducts({ featured: true, perPage: limit });
  return products;
}

/**
 * Product detail by slug. Tries `/products/{slug}` first and falls back to
 * a `?slug=` lookup. Returns null when the product does not exist (404).
 * Throws CatalogError when the API is unreachable (caught by error.tsx).
 */
export async function getProductBySlug(slug: string): Promise<Product | null> {
  try {
    const json = await fetchApi<unknown>(`/products/${encodeURIComponent(slug)}`, {
      revalidate: 60,
      tags: [CATALOG_TAGS.products],
    });
    const raw = extractItem(json);
    return raw ? normalizeProduct(raw) : null;
  } catch (error) {
    if (error instanceof CatalogError && error.status === 404) {
      const { products } = await getProducts({ slug });
      // Only accept an exact slug match to avoid wrong results if the API
      // ignores unknown query params.
      return products.find((p) => p.slug === slug) ?? null;
    }
    throw error;
  }
}

/** Related products from the same category. */
export async function getRelatedProducts(
  categoryId: string,
  excludeId: string,
  limit = 4
): Promise<Product[]> {
  if (!categoryId) return [];
  try {
    const { products } = await getProducts({ categoryId, perPage: limit + 4 });
    return products.filter((p) => p.id !== excludeId).slice(0, limit);
  } catch {
    // Related products are secondary: never break the detail page for them.
    return [];
  }
}

export async function getCategories(): Promise<Category[]> {
  const json = await fetchApi<unknown>('/categories', {
    revalidate: 300,
    tags: [CATALOG_TAGS.categories],
    fallback: { data: [] },
  });

  return extractList(json).map((raw) => ({
    id: str(raw.id),
    name: str(raw.name),
    slug: str(raw.slug),
    description: raw.description ? str(raw.description) : undefined,
    image: str(raw.image ?? raw.cover_image) || undefined,
    productCount:
      raw.products_count !== undefined || raw.productCount !== undefined
        ? num(raw.products_count ?? raw.productCount)
        : undefined,
    children: Array.isArray(raw.children)
      ? (raw.children as Raw[]).map((child) => ({
          id: str(child.id),
          name: str(child.name),
          slug: str(child.slug),
          isActive: bool(child.is_active ?? child.isActive, true),
        }))
      : undefined,
    isActive: bool(raw.is_active ?? raw.isActive, true),
  }));
}
