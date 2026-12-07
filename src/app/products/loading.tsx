import { ProductGridSkeleton, Skeleton } from "@/components/ui/skeleton";

/**
 * Loading state for /products.
 * Skeleton mirrors the toolbar + sidebar + grid layout with fixed
 * geometry to avoid Cumulative Layout Shift while the API responds.
 */
export default function ProductsLoading() {
  return (
    <div className="py-8 lg:py-12" role="status" aria-label="Cargando productos">
      <div className="container space-y-8">
        {/* Header */}
        <div className="space-y-2">
          <Skeleton className="h-9 w-56" />
          <Skeleton className="h-4 w-72" />
        </div>

        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row gap-4">
          <Skeleton className="h-10 w-full max-w-md" />
          <div className="flex gap-2">
            <Skeleton className="h-10 w-44" />
            <Skeleton className="h-10 w-10" />
          </div>
        </div>

        {/* Sidebar + grid */}
        <div className="flex gap-8">
          <aside className="hidden lg:block w-64 flex-shrink-0 space-y-4">
            <Skeleton className="h-5 w-32" />
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-center gap-2">
                <Skeleton className="h-4 w-4 rounded-full" />
                <Skeleton className="h-4 w-24" />
              </div>
            ))}
          </aside>
          <main className="flex-1 min-w-0">
            <ProductGridSkeleton count={12} className="grid-cols-1 sm:grid-cols-2 xl:grid-cols-3" />
          </main>
        </div>
      </div>
      <span className="sr-only">Cargando productos…</span>
    </div>
  );
}
