"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { RefreshCw, Home, PackageSearch } from "lucide-react";

/** Segment-level error boundary for the product detail route. */
export default function ProductDetailError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Error en el detalle del producto:", error);
  }, [error]);

  return (
    <div className="min-h-[50vh] flex items-center justify-center px-4 py-16">
      <div className="text-center max-w-md">
        <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10 text-destructive mb-6">
          <PackageSearch className="h-8 w-8" aria-hidden="true" />
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          No se pudo cargar el producto
        </h1>
        <p className="text-gray-600 mb-6">
          No pudimos obtener la información de este producto. Inténtalo de nuevo
          o vuelve al catálogo.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button onClick={reset} className="gap-2">
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Reintentar
          </Button>
          <Link href="/products">
            <Button variant="outline" className="gap-2">
              <Home className="h-4 w-4" aria-hidden="true" />
              Ver catálogo
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
