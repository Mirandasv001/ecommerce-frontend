import { Skeleton } from "@/components/ui/skeleton";

/**
 * Loading state for /checkout. Mirrors the two-column checkout layout
 * (form steps + order summary) with fixed geometry to avoid layout shift.
 */
export default function CheckoutLoading() {
  return (
    <div className="py-8 lg:py-12" role="status" aria-label="Cargando checkout">
      <div className="container space-y-8">
        <div className="space-y-2">
          <Skeleton className="h-9 w-52" />
          <Skeleton className="h-4 w-72" />
        </div>

        <div className="flex gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-10 flex-1" />
          ))}
        </div>

        <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
          <div className="space-y-6">
            <Skeleton className="h-64 w-full rounded-xl" />
            <Skeleton className="h-48 w-full rounded-xl" />
            <Skeleton className="h-40 w-full rounded-xl" />
          </div>
          <div className="space-y-4">
            <Skeleton className="h-80 w-full rounded-xl" />
            <Skeleton className="h-12 w-full rounded-xl" />
          </div>
        </div>
      </div>
      <span className="sr-only">Preparando el proceso de pago…</span>
    </div>
  );
}
