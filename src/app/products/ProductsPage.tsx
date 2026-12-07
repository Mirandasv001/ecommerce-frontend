"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ProductCard } from "@/components/product/product-card";
import { Filter, X, Search, ChevronLeft, ChevronRight, PackageOpen } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Product, PaginatedResponse } from "@/types";

const sortOptions = [
  { value: "popular", label: "Más populares" },
  { value: "price-asc", label: "Precio: menor a mayor" },
  { value: "price-desc", label: "Precio: mayor a menor" },
  { value: "newest", label: "Más recientes" },
  { value: "rating", label: "Mejor valorados" },
];

interface ProductsPageProps {
  /** Real products fetched by the Server Component from the Laravel API. */
  initialProducts: Product[];
  meta?: PaginatedResponse<Product>["meta"] | null;
}

export function ProductsPage({ initialProducts, meta }: ProductsPageProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("popular");
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  // Derive category filters from the real API data instead of a static list.
  const categories = useMemo(() => {
    const map = new Map<string, string>();
    initialProducts.forEach((p) => {
      if (p.category?.slug && p.category?.name) {
        map.set(p.category.slug, p.category.name);
      }
    });
    return [
      { slug: "all", name: "Todas" },
      ...Array.from(map.entries()).map(([slug, name]) => ({ slug, name })),
    ];
  }, [initialProducts]);

  const [selectedCategory, setSelectedCategory] = useState("all");

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return initialProducts
      .filter((p) => {
        if (selectedCategory !== "all" && p.category.slug !== selectedCategory) return false;
        if (query && !p.name.toLowerCase().includes(query)) return false;
        return true;
      })
      .sort((a, b) => {
        switch (sortBy) {
          case "price-asc":
            return a.price - b.price;
          case "price-desc":
            return b.price - a.price;
          case "newest":
            return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
          case "rating":
            return (b.rating ?? 0) - (a.rating ?? 0);
          default:
            return (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0);
        }
      });
  }, [initialProducts, selectedCategory, searchQuery, sortBy]);

  const total = meta?.total ?? initialProducts.length;

  return (
    <div className="py-8 lg:py-12">
      <div className="container">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl lg:text-4xl font-bold text-gray-900">Productos</h1>
          <p className="text-gray-600 mt-1">
            {typeof total === "number"
              ? `${total} producto${total !== 1 ? "s" : ""} en el catálogo`
              : "Descubre nuestro catálogo completo"}
          </p>
        </div>

        {/* Toolbar */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-8">
          <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto flex-1">
            <div className="relative flex-1 max-w-md">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400"
                aria-hidden="true"
              />
              <Input
                type="search"
                placeholder="Buscar productos..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
                aria-label="Buscar productos"
              />
            </div>
            <div className="flex items-center gap-2">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="h-10 px-3 py-2 rounded-md border border-gray-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                aria-label="Ordenar por"
              >
                {sortOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <Button
                variant="outline"
                size="icon"
                onClick={() => setShowFilters(!showFilters)}
                className="lg:hidden"
                aria-label={showFilters ? "Ocultar filtros" : "Mostrar filtros"}
              >
                <Filter className="h-5 w-5" aria-hidden="true" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={() => setViewMode(viewMode === "grid" ? "list" : "grid")}
                aria-label={viewMode === "grid" ? "Vista lista" : "Vista cuadrícula"}
              >
                {viewMode === "grid" ? (
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                ) : (
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h8m-8 6h16M4 18h8" />
                  </svg>
                )}
              </Button>
            </div>
          </div>

          <div className="hidden lg:flex items-center text-sm text-gray-600">
            {filteredProducts.length} producto{filteredProducts.length !== 1 ? "s" : ""} encontrado
            {filteredProducts.length !== 1 ? "s" : ""}
          </div>
        </div>

        {/* Content */}
        <div className="flex gap-8">
          {/* Sidebar Filters */}
          <aside
            className={cn(
              "w-64 flex-shrink-0 lg:block",
              showFilters ? "block" : "hidden lg:block"
            )}
          >
            <div className="sticky top-24 space-y-6">
              <div>
                <h3 className="font-semibold text-gray-900 mb-3">Categorías</h3>
                <div className="space-y-2">
                  {categories.map((cat) => (
                    <label key={cat.slug} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="category"
                        value={cat.slug}
                        checked={selectedCategory === cat.slug}
                        onChange={() => setSelectedCategory(cat.slug)}
                        className="h-4 w-4 text-primary border-gray-300 focus:ring-primary"
                      />
                      <span className="text-sm text-gray-700">{cat.name}</span>
                    </label>
                  ))}
                </div>
              </div>

              {selectedCategory !== "all" || searchQuery ? (
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => {
                    setSelectedCategory("all");
                    setSearchQuery("");
                  }}
                >
                  <X className="h-4 w-4 mr-2" aria-hidden="true" />
                  Limpiar filtros
                </Button>
              ) : null}
            </div>
          </aside>

          {/* Products */}
          <main className="flex-1 min-w-0">
            {filteredProducts.length === 0 ? (
              <div className="text-center py-16">
                <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-gray-100 mb-4">
                  <PackageOpen className="h-8 w-8 text-gray-400" aria-hidden="true" />
                </div>
                <h2 className="text-xl font-semibold text-gray-900 mb-2">
                  No se encontraron productos
                </h2>
                <p className="text-gray-600 mb-4">
                  {searchQuery
                    ? `No hay resultados para "${searchQuery}"`
                    : "No hay productos en esta categoría"}
                </p>
                <Button
                  variant="outline"
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedCategory("all");
                  }}
                >
                  Limpiar filtros
                </Button>
              </div>
            ) : (
              <>
                <div className="lg:hidden mb-4 text-sm text-gray-600">
                  {filteredProducts.length} producto
                  {filteredProducts.length !== 1 ? "s" : ""} encontrado
                  {filteredProducts.length !== 1 ? "s" : ""}
                </div>

                <div
                  className={cn(
                    "grid gap-6",
                    viewMode === "grid"
                      ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                      : "grid-cols-1"
                  )}
                >
                  {filteredProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      variant={viewMode === "grid" ? "grid" : "list"}
                    />
                  ))}
                </div>

                {/* Pagination (API meta) */}
                {meta && meta.lastPage > 1 && (
                  <nav
                    className="mt-10 flex items-center justify-center gap-2"
                    aria-label="Paginación"
                  >
                    <Button variant="outline" size="icon" disabled={meta.currentPage <= 1}>
                      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    </Button>
                    {Array.from({ length: meta.lastPage }, (_, i) => i + 1)
                      .filter((p) => Math.abs(p - meta.currentPage) <= 2 || p === 1 || p === meta.lastPage)
                      .map((p, index, arr) => (
                        <span key={p} className="flex items-center gap-2">
                          {index > 0 && arr[index - 1] !== p - 1 && (
                            <span className="px-1 text-gray-400">…</span>
                          )}
                          <Button
                            variant="outline"
                            size="icon"
                            aria-current={p === meta.currentPage ? "page" : undefined}
                            className={
                              p === meta.currentPage
                                ? "bg-primary text-primary-foreground border-primary"
                                : undefined
                            }
                            onClick={() => {
                              const url = new URL(window.location.href);
                              url.searchParams.set("page", String(p));
                              window.location.href = url.toString();
                            }}
                          >
                            {p}
                          </Button>
                        </span>
                      ))}
                    <Button variant="outline" size="icon" disabled={meta.currentPage >= meta.lastPage}>
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </nav>
                )}
              </>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
