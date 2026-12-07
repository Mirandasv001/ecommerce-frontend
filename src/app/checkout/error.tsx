"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { RefreshCw, Home, ShoppingBag } from "lucide-react";

/** Segment-level error boundary for the checkout flow. */
export default function CheckoutError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Error en el checkout:", error);
  }, [error]);

  return (
    <div className="min-h-[50vh] flex items-center justify-center px-4 py-16">
      <div className="text-center max-w-md">
        <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10 text-destructive mb-6">
          <ShoppingBag className="h-8 w-8" aria-hidden="true" />
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          No se pudo preparar el pago
        </h1>
        <p className="text-gray-600 mb-6">
          Ha ocurrido un error al cargar el proceso de compra. Tu carrito se ha
          conservado; inténtalo de nuevo.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button onClick={reset} className="gap-2">
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Reintentar
          </Button>
          <Link href="/cart">
            <Button variant="outline" className="gap-2">
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              Volver al carrito
            </Button>
          </Link>
          <Link href="/">
            <Button variant="ghost" className="gap-2">
              <Home className="h-4 w-4" aria-hidden="true" />
              Inicio
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
