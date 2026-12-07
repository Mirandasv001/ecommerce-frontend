import Link from "next/link";
import { Suspense } from "react";
import { ShoppingBag, Truck, Shield, RotateCcw, Star, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  ProductGridSkeleton,
  CategoryGridSkeleton,
} from "@/components/ui/skeleton";
import { FeaturedProducts } from "@/components/sections/featured-products";
import { CategoriesSection } from "@/components/sections/categories-section";
import { NewsletterForm } from "@/components/newsletter-form";

const features = [
  {
    icon: Truck,
    title: "Envío gratis",
    description: "En pedidos superiores a 50€. Entrega en 24-48h.",
  },
  {
    icon: Shield,
    title: "Pago seguro",
    description: "SSL 256-bit. Múltiples métodos de pago disponibles.",
  },
  {
    icon: RotateCcw,
    title: "Devoluciones fáciles",
    description: "30 días para cambiar o devolver tu compra sin coste.",
  },
  {
    icon: Star,
    title: "Garantía de calidad",
    description: "Productos seleccionados con los mejores estándares.",
  },
];

/**
 * Home page as an async Server Component.
 * Product/category data comes from the Laravel API (ISR, revalidate: 60)
 * and streams in via <Suspense> so the hero renders immediately.
 */
export default async function HomePage() {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary/5 via-background to-accent/5 py-20 lg:py-32">
        <div className="container">
          <div className="max-w-3xl mx-auto text-center">
            <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary mb-6">
              <Zap className="h-4 w-4" aria-hidden="true" />
              ¡Nueva colección primavera-verano ya disponible!
            </span>
            <h1 className="text-4xl lg:text-6xl font-bold tracking-tight text-gray-900 mb-6">
              Descubre los mejores <span className="text-primary">productos</span> al mejor precio
            </h1>
            <p className="text-lg lg:text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
              Miles de productos con envío gratis, devoluciones en 30 días y atención al cliente 24/7.
              Tu satisfacción es nuestra prioridad.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/products">
                <Button size="lg" className="w-full sm:w-auto gap-2">
                  <ShoppingBag className="h-5 w-5" aria-hidden="true" />
                  Comprar ahora
                </Button>
              </Link>
              <Link href="/categories">
                <Button size="lg" variant="outline" className="w-full sm:w-auto">
                  Ver categorías
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Decorative elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
          <div className="absolute -top-40 -right-40 w-80 h-80 rounded-full bg-primary/5 blur-3xl" />
          <div className="absolute -bottom-40 -left-40 w-80 h-80 rounded-full bg-accent/5 blur-3xl" />
        </div>
      </section>

      {/* Features */}
      <section className="py-16 bg-white border-y border-gray-100">
        <div className="container">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature) => (
              <div key={feature.title} className="flex flex-col items-center text-center p-6">
                <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10 text-primary mb-4">
                  <feature.icon className="h-7 w-7" aria-hidden="true" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-sm text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories (streams in with its own skeleton) */}
      <Suspense
        fallback={
          <section className="py-20">
            <div className="container space-y-10">
              <div className="space-y-2">
                <div className="h-8 w-72 rounded-md bg-gray-200 animate-pulse" />
                <div className="h-4 w-56 rounded-md bg-gray-200 animate-pulse" />
              </div>
              <CategoryGridSkeleton />
            </div>
          </section>
        }
      >
        <CategoriesSection />
      </Suspense>

      {/* Featured products (streams in with its own skeleton) */}
      <Suspense
        fallback={
          <section className="py-20 bg-gray-50">
            <div className="container space-y-10">
              <div className="space-y-2">
                <div className="h-8 w-72 rounded-md bg-gray-200 animate-pulse" />
                <div className="h-4 w-56 rounded-md bg-gray-200 animate-pulse" />
              </div>
              <ProductGridSkeleton count={8} />
            </div>
          </section>
        }
      >
        <FeaturedProducts />
      </Suspense>

      {/* Newsletter */}
      <section className="py-20 bg-gray-900">
        <div className="container">
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="text-3xl font-bold text-white mb-4">Suscríbete a nuestra newsletter</h2>
            <p className="text-gray-300 mb-6">
              Recibe ofertas exclusivas, novedades y consejos directamente en tu bandeja de entrada.
              Sin spam, solo lo mejor.
            </p>
            <NewsletterForm />
            <p className="text-xs text-gray-500 mt-4">
              Al suscribirte aceptas nuestra <a href="/privacy" className="underline hover:text-white">política de privacidad</a>.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
