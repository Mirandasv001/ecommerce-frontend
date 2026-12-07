import Link from "next/link";
import Image from "next/image";
import { Card, CardContent } from "@/components/ui/card";
import { ChevronRight, Package } from "lucide-react";
import type { Category } from "@/types";

interface CategoriesPageProps {
  /** Real categories fetched by the Server Component from the Laravel API. */
  categories: Category[];
}

/**
 * Server-rendered categories grid (no interactivity beyond links).
 */
export function CategoriesPage({ categories }: CategoriesPageProps) {
  return (
    <div className="py-8 lg:py-12">
      <div className="container">
        {/* Page Header */}
        <div className="mb-10 text-center">
          <h1 className="text-3xl lg:text-4xl font-bold text-gray-900">Categorías</h1>
          <p className="text-gray-600 mt-2 max-w-2xl mx-auto">
            Explora nuestras categorías y encuentra exactamente lo que buscas.
            Miles de productos organizados para ti.
          </p>
        </div>

        {/* Categories Grid */}
        {categories.length === 0 ? (
          <p className="text-center text-gray-500 py-12">
            No hay categorías disponibles en este momento.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((category) => (
              <Link
                key={category.id}
                href={`/products?category=${category.slug}`}
                className="group relative overflow-hidden rounded-xl border border-gray-200 bg-white transition-all duration-300 hover:shadow-xl hover:-translate-y-1"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-gray-100">
                  {category.image ? (
                    <Image
                      src={category.image}
                      alt=""
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    />
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-accent/20" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />

                  {/* Product count badge */}
                  {typeof category.productCount === "number" && (
                    <div className="absolute top-4 left-4">
                      <span className="inline-flex items-center gap-1 rounded-full bg-white/90 backdrop-blur px-3 py-1 text-sm font-medium text-gray-900">
                        <Package className="h-4 w-4" aria-hidden="true" />
                        {category.productCount} productos
                      </span>
                    </div>
                  )}
                </div>

                <CardContent className="p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h2 className="text-xl font-bold text-gray-900 group-hover:text-primary transition-colors">
                        {category.name}
                      </h2>
                      {category.description && (
                        <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                          {category.description}
                        </p>
                      )}
                    </div>
                    <ChevronRight
                      className="h-6 w-6 text-gray-400 group-hover:text-primary group-hover:translate-x-1 transition-all shrink-0 mt-1"
                      aria-hidden="true"
                    />
                  </div>

                  {/* Subcategories preview (when the API returns children) */}
                  {category.children && category.children.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {category.children.slice(0, 4).map((sub) => (
                        <span
                          key={sub.id}
                          className="text-xs px-2 py-1 rounded bg-gray-100 text-gray-600 hover:bg-primary/10 hover:text-primary transition-colors"
                        >
                          {sub.name}
                        </span>
                      ))}
                      {category.children.length > 4 && (
                        <span className="text-xs px-2 py-1 rounded bg-gray-100 text-gray-500">
                          +{category.children.length - 4} más
                        </span>
                      )}
                    </div>
                  )}
                </CardContent>
              </Link>
            ))}
          </div>
        )}

        {/* All categories link */}
        <div className="mt-12 text-center">
          <Link
            href="/products"
            className="inline-flex items-center gap-2 text-primary font-medium hover:underline"
          >
            Ver todos los productos <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {/* Featured sections */}
        <section className="mt-20">
          <h2 className="text-2xl font-bold text-gray-900 text-center mb-10">¿Necesitas ayuda?</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {[
              {
                icon: (
                  <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                ),
                title: "Guías de compra",
                description: "Te ayudamos a elegir el mejor producto según tus necesidades.",
                href: "/guides",
              },
              {
                icon: (
                  <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
                  </svg>
                ),
                title: "Comparar productos",
                description: "Compara características y precios lado a lado.",
                href: "/compare",
              },
              {
                icon: (
                  <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                ),
                title: "Atención al cliente",
                description: "Nuestro equipo está disponible para resolver tus dudas.",
                href: "/contact",
              },
            ].map((item) => (
              <Card key={item.title} className="text-center p-6 hover:shadow-md transition-shadow">
                <div className="inline-flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10 text-primary mb-4">
                  {item.icon}
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{item.title}</h3>
                <p className="text-sm text-gray-600 mb-4">{item.description}</p>
                <Link
                  href={item.href}
                  className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
                >
                  Saber más <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Card>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
