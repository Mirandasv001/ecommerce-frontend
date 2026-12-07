import type { Metadata } from "next";
import { Suspense } from "react";
import { getProducts } from "@/lib/catalog";
import { ProductsPage } from "./ProductsPage";
import { ProductGridSkeleton } from "@/components/ui/skeleton";

const baseMetadata: Metadata = {
  title: "Productos",
  description:
    "Explora nuestro catálogo completo de productos. Encuentra lo que buscas con filtros avanzados y ordenación.",
};

/**
 * SEO dinámico: el título y la descripción reflejan el filtro activo
 * (búsqueda o categoría) para que cada resultado indexable sea único.
 */
export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; page?: string }>;
}): Promise<Metadata> {
  const { q, category, page } = await searchParams;
  const filter = q?.trim() || category?.trim();

  if (!filter) return baseMetadata;

  const suffix = page && Number(page) > 1 ? ` — Página ${page}` : "";
  const title = q
    ? `Resultados para "${q}"${suffix}`
    : `Categoría: ${category}${suffix}`;

  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (category) params.set("category", category);
  if (page) params.set("page", page);
  const query = params.toString();

  return {
    title,
    description: `Productos ${q ? `que coinciden con "${q}"` : `de la categoría ${category}`} en nuestro catálogo. Envío gratis a partir de 50€.`,
    alternates: {
      canonical: query ? `/products?${query}` : "/products",
    },
    robots: { index: true, follow: true },
  };
}

/**
 * Products listing route (Server Component).
 * Fetches `/products` from the Laravel API with ISR (revalidate: 60) and
 * streams the grid via <Suspense> so the toolbar/header paint immediately.
 */
async function ProductCatalog({
  search,
  category,
  page,
}: {
  search?: string;
  category?: string;
  page?: number;
}) {
  const { products, meta } = await getProducts({
    search,
    category,
    page,
    perPage: 24,
  });

  return <ProductsPage initialProducts={products} meta={meta} />;
}

export default async function ProductsPageRoute({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; page?: string }>;
}) {
  const { q, category, page } = await searchParams;

  return (
    <Suspense
      fallback={
        <div className="py-8 lg:py-12">
          <div className="container space-y-8">
            <div className="space-y-2">
              <div className="h-9 w-56 rounded-md bg-gray-200 animate-pulse" />
              <div className="h-4 w-72 rounded-md bg-gray-200 animate-pulse" />
            </div>
            <div className="flex gap-4">
              <div className="h-10 w-72 rounded-md bg-gray-200 animate-pulse" />
              <div className="h-10 w-44 rounded-md bg-gray-200 animate-pulse" />
            </div>
            <ProductGridSkeleton count={12} className="lg:grid-cols-4" />
          </div>
        </div>
      }
    >
      <ProductCatalog
        search={q}
        category={category}
        page={page ? Number(page) : undefined}
      />
    </Suspense>
  );
}
