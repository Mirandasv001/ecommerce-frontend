"use client";

import Link from "next/link";
import Image from "next/image";
import { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Minus, Trash2, ChevronLeft, Truck, Shield, RotateCcw, Search } from "lucide-react";
import { cn, formatCurrency } from "@/lib/utils";
import { useCartStore, useCartItems, useCartSubtotal, useCartTax, useCartShipping, useCartTotal } from "@/lib/cart-store";

export function CartPage() {
  const items = useCartItems();
  const subtotal = useCartSubtotal();
  const tax = useCartTax();
  const shipping = useCartShipping();
  const total = useCartTotal();
  const { updateQuantity, removeItem } = useCartStore();

  const isEmpty = items.length === 0;

  const orderSummary = useMemo(() => [
    { label: "Subtotal", value: formatCurrency(subtotal) },
    { label: "Impuestos (21%)", value: formatCurrency(tax) },
    { label: "Envío", value: shipping === 0 ? "Gratis" : formatCurrency(shipping) },
    { label: "Total", value: formatCurrency(total), isTotal: true },
  ], [subtotal, tax, shipping, total]);

  if (isEmpty) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-4 py-16">
        <div className="text-center max-w-md">
          <div className="inline-flex h-20 w-20 items-center justify-center rounded-full bg-gray-100 mb-6">
            <Search className="h-10 w-10 text-gray-400" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Tu carrito está vacío</h1>
          <p className="text-gray-600 mb-8">
            Parece que aún no has añadido ningún producto. ¡Empieza a comprar ahora!
          </p>
          <Link href="/products">
            <Button size="lg" className="gap-2">
              <Search className="h-5 w-5" />
              Continuar comprando
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="py-8 lg:py-12">
      <div className="container">
        {/* Page Header */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-2">
            <Link href="/" className="text-gray-500 hover:text-gray-700">Inicio</Link>
            <ChevronLeft className="h-4 w-4 text-gray-400" />
            <span className="text-gray-500">Carrito</span>
          </div>
          <h1 className="text-3xl lg:text-4xl font-bold text-gray-900">Carrito de compra</h1>
          <p className="text-gray-600 mt-1">{items.length} artículo{items.length !== 1 ? "s" : ""} en tu carrito</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2">
            <div className="space-y-4">
              {items.map((item) => (
                <Card key={item.id} className="overflow-hidden transition-shadow hover:shadow-md">
                  <div className="flex flex-col md:flex-row gap-4 p-4">
                    {/* Product Image */}
                    <Link href={`/products/${item.product.slug}`} className="relative h-24 w-24 md:h-32 md:w-32 flex-shrink-0 overflow-hidden rounded-lg bg-gray-100">
                      <Image
                        src={item.product.images[0]?.url || "https://via.placeholder.com/128"}
                        alt={item.product.name}
                        fill
                        className="object-cover"
                        sizes="(max-width: 768px) 96px, 128px"
                      />
                    </Link>

                    {/* Product Info */}
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <Link href={`/products/${item.product.slug}`}>
                          <h3 className="font-semibold text-gray-900 hover:text-primary transition-colors line-clamp-2">
                            {item.product.name}
                          </h3>
                        </Link>
                        {item.variant && (
                          <p className="text-sm text-gray-500 mt-1">{item.variant.name}</p>
                        )}
                        <p className="text-lg font-bold text-gray-900 mt-2">
                          {formatCurrency(item.variant?.price || item.product.price)}
                        </p>
                      </div>

                      {/* Quantity & Remove */}
                      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mt-4 pt-4 border-t border-gray-100">
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-gray-500">Cantidad:</span>
                          <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden">
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              disabled={item.quantity <= 1}
                              className="p-2 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                              aria-label="Disminuir cantidad"
                            >
                              <Minus className="h-4 w-4" />
                            </button>
                            <span className="px-3 text-sm font-medium w-10 text-center">{item.quantity}</span>
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              disabled={item.quantity >= (item.variant?.stock || item.product.stock)}
                              className="p-2 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                              aria-label="Aumentar cantidad"
                            >
                              <Plus className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                        <button
                          onClick={() => removeItem(item.id)}
                          className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-destructive transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                          Eliminar
                        </button>
                      </div>
                    </div>

                    {/* Line Total */}
                    <div className="flex items-center justify-end md:hidden">
                      <span className="text-lg font-bold text-gray-900">
                        {formatCurrency((item.variant?.price || item.product.price) * item.quantity)}
                      </span>
                    </div>
                  </div>
                </Card>
              ))}

              {/* Promo Code */}
              <Card>
                <CardContent className="p-4 pt-6">
                  <div className="flex flex-col sm:flex-row gap-3">
                    <Input
                      type="text"
                      placeholder="Código promocional"
                      className="flex-1"
                    />
                    <Button variant="outline">Aplicar</Button>
                  </div>
                  <p className="text-xs text-gray-500 mt-2 text-center">
                    Los códigos de descuento se aplicarán en el checkout.
                  </p>
                </CardContent>
              </Card>

              {/* Continue Shopping */}
              <div className="text-center">
                <Link
                  href="/products"
                  className="inline-flex items-center gap-2 text-primary font-medium hover:underline"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Seguir comprando
                </Link>
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <Card className="sticky top-24">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Resumen del pedido</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  {orderSummary.map((row) => (
                    <div
                      key={row.label}
                      className={cn(
                        "flex justify-between",
                        row.isTotal && "text-lg font-bold border-t border-gray-200 pt-3"
                      )}
                    >
                      <span className={cn(row.isTotal && "text-gray-900", !row.isTotal && "text-gray-600")}>
                        {row.label}
                      </span>
                      <span className={cn(row.isTotal && "text-gray-900 font-bold", !row.isTotal && "text-gray-900 font-medium")}>
                        {row.value}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Benefits */}
                <div className="border-t border-gray-200 pt-4 space-y-3">
                  {[
                    { icon: Truck, text: "Envío gratis en pedidos > 50€" },
                    { icon: Shield, text: "Pago 100% seguro" },
                    { icon: RotateCcw, text: "Devoluciones en 30 días" },
                  ].map((benefit) => (
                    <div key={benefit.text} className="flex items-center gap-3 text-sm text-gray-600">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-100 text-green-600 shrink-0">
                        <benefit.icon className="h-4 w-4" />
                      </div>
                      <span>{benefit.text}</span>
                    </div>
                  ))}
                </div>

                {/* Checkout Button */}
                <Link href="/checkout" className="block">
                  <Button className="w-full py-3 text-lg" size="lg">
                    Proceder al pago
                  </Button>
                </Link>

                <p className="text-xs text-gray-500 text-center">
                  Al continuar, aceptas nuestros <a href="/terms" className="underline hover:text-primary">términos y condiciones</a> y <a href="/privacy" className="underline hover:text-primary">política de privacidad</a>.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}