import { Skeleton } from "@/components/ui/skeleton";

/**
 * Loading state for /historial.
 * Table skeleton with fixed row heights (avoid CLS) while the orders
 * are fetched from the Laravel API.
 */
export default function HistorialLoading() {
  return (
    <div className="py-8 lg:py-12" role="status" aria-label="Cargando historial de compras">
      <div className="container space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div className="space-y-2">
            <Skeleton className="h-9 w-72" />
            <Skeleton className="h-4 w-56" />
          </div>
          <Skeleton className="h-5 w-40" />
        </div>

        {/* Table */}
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
          {/* Head */}
          <div className="bg-gray-50 border-b border-gray-200 px-6 py-3.5">
            <div className="grid grid-cols-12 gap-4">
              <Skeleton className="h-4 w-20 col-span-3" />
              <Skeleton className="h-4 w-20 col-span-2" />
              <Skeleton className="h-4 w-20 col-span-3" />
              <Skeleton className="h-4 w-16 col-span-1 justify-self-center" />
              <Skeleton className="h-4 w-16 col-span-3 justify-self-end" />
            </div>
          </div>

          {/* Rows */}
          <div className="divide-y divide-gray-100">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="px-6 py-4">
                <div className="grid grid-cols-12 items-center gap-4">
                  <div className="col-span-3 flex items-center gap-3">
                    <Skeleton className="h-9 w-9 rounded-lg" />
                    <div className="space-y-1.5">
                      <Skeleton className="h-4 w-24" />
                      <Skeleton className="h-3 w-16" />
                    </div>
                  </div>
                  <Skeleton className="h-4 w-24 col-span-2" />
                  <Skeleton className="h-6 w-24 rounded-full col-span-3" />
                  <Skeleton className="h-4 w-8 col-span-1 justify-self-center" />
                  <Skeleton className="h-4 w-16 col-span-3 justify-self-end" />
                </div>
              </div>
            ))}
          </div>

          {/* Footer */}
          <div className="bg-gray-50 border-t border-gray-200 px-6 py-3.5">
            <div className="grid grid-cols-12 gap-4">
              <Skeleton className="h-5 w-32 col-span-9" />
              <Skeleton className="h-5 w-24 col-span-3 justify-self-end" />
            </div>
          </div>
        </div>
      </div>
      <span className="sr-only">Cargando historial de compras…</span>
    </div>
  );
}
