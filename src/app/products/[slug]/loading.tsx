import { ProductGridSkeleton, Skeleton } from "@/components/ui/skeleton";

/**
 * Loading state for /products/[slug].
 * Fixed geometry (square gallery + info column) prevents CLS.
 */
export default function ProductDetailLoading() {
  return (
    <div className="py-8 lg:py-12">
      <div className="container space-y-6">
        {/* Breadcrumb skeleton */}
        <div className="flex items-center gap-2">
          <Skeleton className="h-4 w-12" />
          <Skeleton className="h-4 w-4" />
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-4 w-4" />
          <Skeleton className="h-4 w-32" />
        </div>

        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12">
          {/* Gallery skeleton */}
          <div className="space-y-3">
            <div className="aspect-square w-full rounded-xl bg-gray-200 animate-pulse" />
            <div className="grid grid-cols-5 gap-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="aspect-square rounded-lg bg-gray-200 animate-pulse" />
              ))}
            </div>
          </div>

          {/* Info skeleton */}
          <div className="space-y-4">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-10 w-3/4" />
            <div className="flex items-center gap-3">
              <Skeleton className="h-8 w-28" />
              <Skeleton className="h-6 w-20" />
            </div>
            <div className="space-y-2 pt-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
            </div>
            <div className="flex gap-3 pt-4">
              <Skeleton className="h-12 w-32 rounded-lg" />
              <Skeleton className="h-12 flex-1 rounded-lg" />
            </div>
            <div className="grid grid-cols-2 gap-4 pt-4">
              <Skeleton className="h-12 rounded-lg" />
              <Skeleton className="h-12 rounded-lg" />
            </div>
          </div>
        </div>

        {/* Related skeleton */}
        <div className="space-y-6 pt-10 border-t border-gray-200">
          <Skeleton className="h-7 w-64" />
          <ProductGridSkeleton count={4} />
        </div>
      </div>
    </div>
  );
}
