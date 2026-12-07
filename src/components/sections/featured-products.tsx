import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { getFeaturedProducts } from "@/lib/catalog";
import { ProductCard } from "@/components/product/product-card";

/**
 * Async Server Component: fetches featured products from the Laravel API
 * with ISR (revalidate: 60). Rendered inside <Suspense> on the homepage
 * so the shell streams immediately (better TTFB/LCP).
 */
export async function FeaturedProducts({ limit = 8 }: { limit?: number }) {
  const products = await getFeaturedProducts(limit);

  return (
    <section className="py-20 bg-gray-50">
      <div className="container">
        <div className="flex items-center justify-between mb-10">
          <div>
            <h2 className="text-3xl font-bold text-gray-900">Productos destacados</h2>
            <p className="text-gray-600 mt-1">Lo más vendido y mejor valorado</p>
          </div>
          <Link
            href="/products"
            className="inline-flex items-center gap-2 text-primary font-medium hover:underline"
          >
            Ver todos <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {products.length === 0 ? (
          <p className="text-center text-gray-500 py-12">
            No hay productos destacados disponibles en este momento.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
