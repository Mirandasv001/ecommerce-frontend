"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { RefreshCw, Home, WifiOff } from "lucide-react";
import Link from "next/link";

/**
 * Global error boundary. Catches API outages (CatalogError from
 * src/lib/catalog.ts) and any rendering failure. The `reset()` function
 * re-renders the failed segment, which re-fetches from the API.
 */
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Application error:", error);
  }, [error]);

  const isApiError =
    error.name === "CatalogError" ||
    error.message.includes("API") ||
    error.message.includes("fetch");

  return (
    <div className="min-h-[60vh] bg-gray-50 flex items-center justify-center px-4 py-16">
      <div className="text-center max-w-md">
        <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10 text-destructive mb-6">
          {isApiError ? (
            <WifiOff className="h-8 w-8" aria-hidden="true" />
          ) : (
            <RefreshCw className="h-8 w-8" aria-hidden="true" />
          )}
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          {isApiError ? "No se pudo cargar el catálogo" : "¡Ups! Algo ha salido mal"}
        </h1>
        <p className="text-gray-600 mb-6">
          {isApiError
            ? "No hay conexión con la tienda en este momento. Comprueba que la API esté disponible e inténtalo de nuevo."
            : "Ha ocurrido un error inesperado. Nuestro equipo ha sido notificado."}
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button onClick={reset} className="gap-2">
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Reintentar
          </Button>
          <Link href="/">
            <Button variant="outline" className="gap-2">
              <Home className="h-4 w-4" aria-hidden="true" />
              Ir al inicio
            </Button>
          </Link>
        </div>
        {process.env.NODE_ENV === "development" && (
          <details className="mt-8 text-left">
            <summary className="cursor-pointer text-sm text-gray-500">
              Detalles del error (desarrollo)
            </summary>
            <pre className="mt-2 p-4 bg-gray-100 rounded text-xs overflow-auto text-gray-700">
              {error.message}
              {error.digest && `\nDigest: ${error.digest}`}
            </pre>
          </details>
        )}
      </div>
    </div>
  );
}
