import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ChevronRight, Package } from "lucide-react";
import { getProductBySlug, getRelatedProducts, CatalogError } from "@/lib/catalog";
import { formatCurrency, formatDate } from "@/lib/utils";
import { ProductGallery } from "@/components/product/product-gallery";
import { ProductPurchase } from "@/components/product/product-purchase";
import { ProductCard } from "@/components/product/product-card";
import { ProductGridSkeleton } from "@/components/ui/skeleton";

/**
 * Blocking (runtime-rendered) route: the layout's Header reads `usePathname()`,
 * which for a dynamic segment only exists at request time. Without this, Next
 * cannot prerender a static shell that includes URL data for this route.
 */
export const dynamic = 'force-dynamic';

interface ProductDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ProductDetailPageProps): Promise<Metadata> {
  const { slug } = await params;

  try {
    const product = await getProductBySlug(slug);
    if (!product) {
      return { title: "Producto no encontrado" };
    }

    const description =
      product.shortDescription ||
      product.description.slice(0, 155) ||
      `${product.name} disponible en nuestra tienda.`;

    return {
      title: product.name,
      description,
      openGraph: {
        title: product.name,
        description,
        type: "website",
        images: product.images[0]
          ? [{ url: product.images[0].url, alt: product.images[0].alt ?? product.name }]
          : [],
      },
    };
  } catch {
    return { title: "Producto" };
  }
}

/**
 * Product detail page (Server Component).
 * Fetches `/products/{slug}` from the Laravel API with ISR (revalidate: 60).
 * 404 → notFound() (route handler), API down → throws to error.tsx.
 */
export default async function ProductDetailPage({ params }: ProductDetailPageProps) {
  const { slug } = await params;

  let product;
  try {
    product = await getProductBySlug(slug);
  } catch (error) {
    // Distinguish "API down" (error boundary) from "does not exist" (404).
    if (error instanceof CatalogError && error.status === 404) {
      notFound();
    }
    throw error;
  }

  if (!product) {
    notFound();
  }

  const hasDiscount =
    typeof product.compareAtPrice === "number" && product.compareAtPrice > product.price;

  return (
    <div className="py-8 lg:py-12">
      <div className="container">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-sm text-gray-500">
          <Link href="/" className="hover:text-primary transition-colors">
            Inicio
          </Link>
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
          <Link href="/products" className="hover:text-primary transition-colors">
            Productos
          </Link>
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
          <Link
            href={`/products?category=${product.category.slug}`}
            className="hover:text-primary transition-colors"
          >
            {product.category.name}
          </Link>
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
          <span className="text-gray-900 font-medium truncate">{product.name}</span>
        </nav>

        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12">
          {/* Gallery */}
          <ProductGallery images={product.images} alt={product.name} />

          {/* Info */}
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-primary">
              {product.category.name}
            </p>
            <h1 className="mt-2 text-3xl lg:text-4xl font-bold text-gray-900">
              {product.name}
            </h1>

            <div className="mt-4 flex flex-wrap items-baseline gap-3">
              <span className="text-3xl font-bold text-gray-900">
                {formatCurrency(product.price)}
              </span>
              {hasDiscount && (
                <>
                  <span className="text-lg text-gray-400 line-through">
                    {formatCurrency(product.compareAtPrice!)}
                  </span>
                  <span className="rounded-full bg-destructive/10 px-2.5 py-1 text-xs font-bold text-destructive">
                    Ahorra {formatCurrency(product.compareAtPrice! - product.price)}
                  </span>
                </>
              )}
            </div>

            {typeof product.rating === "number" && (
              <div className="mt-3 flex items-center gap-2 text-sm text-gray-600">
                <span className="font-medium text-gray-900">{product.rating.toFixed(1)}</span>
                <span aria-hidden="true" className="text-yellow-500">
                  ★★★★★
                </span>
                {typeof product.reviewsCount === "number" && (
                  <span>({product.reviewsCount} reseñas)</span>
                )}
              </div>
            )}

            <p className="mt-4 text-gray-600 leading-relaxed">
              {product.shortDescription || product.description}
            </p>

            <div className="mt-8">
              <ProductPurchase product={product} />
            </div>

            {/* Meta */}
            <dl className="mt-8 border-t border-gray-200 pt-6 grid grid-cols-2 gap-4 text-sm">
              <div>
                <dt className="text-gray-500">SKU</dt>
                <dd className="font-medium text-gray-900">{product.sku}</dd>
              </div>
              <div>
                <dt className="text-gray-500">Actualizado</dt>
                <dd className="font-medium text-gray-900">
                  {product.updatedAt ? formatDate(product.updatedAt) : "—"}
                </dd>
              </div>
              {product.brand && (
                <div>
                  <dt className="text-gray-500">Marca</dt>
                  <dd className="font-medium text-gray-900">{product.brand.name}</dd>
                </div>
              )}
            </dl>

            {/* Attributes */}
            {product.attributes.length > 0 && (
              <div className="mt-6">
                <h2 className="text-sm font-medium text-gray-900 mb-2">Características</h2>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {product.attributes.map((attr) => (
                    <li
                      key={attr.id}
                      className="flex items-center justify-between rounded-lg bg-gray-50 px-3 py-2 text-sm"
                    >
                      <span className="text-gray-500">{attr.name}</span>
                      <span className="font-medium text-gray-900">{attr.value}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* Full description */}
        {product.description && (
          <section className="mt-16 border-t border-gray-200 pt-10">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Descripción</h2>
            <div className="prose prose-gray max-w-none text-gray-600 leading-relaxed whitespace-pre-line">
              {product.description}
            </div>
          </section>
        )}

        {/* Related products (streams separately) */}
        <section className="mt-16 border-t border-gray-200 pt-10">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Productos relacionados</h2>
          <Suspense fallback={<ProductGridSkeleton count={4} />}>
            <RelatedProducts
              categoryId={product.categoryId}
              excludeId={product.id}
            />
          </Suspense>
        </section>
      </div>
    </div>
  );
}

async function RelatedProducts({
  categoryId,
  excludeId,
}: {
  categoryId: string;
  excludeId: string;
}) {
  const related = await getRelatedProducts(categoryId, excludeId, 4);

  if (related.length === 0) {
    return (
      <p className="flex items-center gap-2 text-gray-500 text-sm">
        <Package className="h-4 w-4" aria-hidden="true" />
        No hay productos relacionados todavía.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {related.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
