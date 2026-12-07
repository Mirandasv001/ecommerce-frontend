import Link from "next/link";
import Image from "next/image";
import { ChevronRight } from "lucide-react";
import { getCategories } from "@/lib/catalog";
import { formatNumber } from "@/lib/utils";

/**
 * Async Server Component: fetches categories from the Laravel API with
 * a longer ISR window (categories change less often than products).
 */
export async function CategoriesSection() {
  const categories = await getCategories();

  return (
    <section className="py-20">
      <div className="container">
        <div className="flex items-center justify-between mb-10">
          <div>
            <h2 className="text-3xl font-bold text-gray-900">Compra por categoría</h2>
            <p className="text-gray-600 mt-1">Explora nuestras principales categorías</p>
          </div>
          <Link
            href="/categories"
            className="hidden sm:inline-flex items-center gap-2 text-primary font-medium hover:underline"
          >
            Ver todas <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {categories.length === 0 ? (
          <p className="text-center text-gray-500 py-12">
            No hay categorías disponibles en este momento.
          </p>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {categories.map((category) => (
              <Link
                key={category.id}
                href={`/products?category=${category.slug}`}
                className="group relative overflow-hidden rounded-xl border border-gray-200 bg-gray-50"
              >
                <div className="relative aspect-[4/3] overflow-hidden">
                  {category.image ? (
                    <Image
                      src={category.image}
                      alt=""
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                      sizes="(max-width: 640px) 50vw, 25vw"
                    />
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-accent/20" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
                </div>
                <div className="absolute inset-0 p-6 flex flex-col justify-end">
                  <h3 className="text-xl font-bold text-white">{category.name}</h3>
                  {typeof category.productCount === "number" && (
                    <p className="text-white/80 text-sm">
                      {formatNumber(category.productCount)} productos
                    </p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}

        <div className="mt-8 text-center sm:hidden">
          <Link
            href="/categories"
            className="inline-flex items-center gap-2 text-primary font-medium hover:underline"
          >
            Ver todas las categorías <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
