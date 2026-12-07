import {
  ProductGridSkeleton,
  CategoryGridSkeleton,
} from "@/components/ui/skeleton";

/**
 * Global loading state (App Router streaming fallback).
 * Uses skeleton geometry identical to the real content (hero → features →
 * categories → products) to avoid Cumulative Layout Shift while the API
 * responds.
 */
export default function Loading() {
  return (
    <div className="flex flex-col" role="status" aria-label="Cargando contenido">
      {/* Hero skeleton */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary/5 via-background to-accent/5 py-20 lg:py-32">
        <div className="container">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <div className="mx-auto h-8 w-72 rounded-full bg-gray-200 animate-pulse" />
            <div className="mx-auto h-14 w-full max-w-2xl rounded-lg bg-gray-200 animate-pulse" />
            <div className="mx-auto h-6 w-full max-w-xl rounded-md bg-gray-200 animate-pulse" />
            <div className="flex justify-center gap-4 pt-4">
              <div className="h-12 w-44 rounded-md bg-gray-200 animate-pulse" />
              <div className="h-12 w-44 rounded-md bg-gray-200 animate-pulse" />
            </div>
          </div>
        </div>
      </section>

      {/* Features skeleton */}
      <section className="py-16 bg-white border-y border-gray-100">
        <div className="container">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex flex-col items-center text-center p-6">
                <div className="h-14 w-14 rounded-xl bg-gray-200 animate-pulse mb-4" />
                <div className="h-4 w-28 rounded-md bg-gray-200 animate-pulse mb-2" />
                <div className="h-3 w-40 rounded-md bg-gray-200 animate-pulse" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories skeleton */}
      <section className="py-20">
        <div className="container space-y-10">
          <div className="space-y-2">
            <div className="h-8 w-72 rounded-md bg-gray-200 animate-pulse" />
            <div className="h-4 w-56 rounded-md bg-gray-200 animate-pulse" />
          </div>
          <CategoryGridSkeleton />
        </div>
      </section>

      {/* Products skeleton */}
      <section className="py-20 bg-gray-50">
        <div className="container space-y-10">
          <div className="space-y-2">
            <div className="h-8 w-72 rounded-md bg-gray-200 animate-pulse" />
            <div className="h-4 w-56 rounded-md bg-gray-200 animate-pulse" />
          </div>
          <ProductGridSkeleton count={8} />
        </div>
      </section>

      <span className="sr-only">Cargando…</span>
    </div>
  );
}
