"use client";

import { useEffect } from "react";
import { X, Plus, Minus, Trash2, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils";
import { useCartItems, useCartSubtotal, useCartTax, useCartShipping, useCartTotal, useCartIsOpen, useCartActions } from "@/lib/cart-store";
import Link from "next/link";
import Image from "next/image";

export function CartDrawer() {
  const isOpen = useCartIsOpen();
  const items = useCartItems();
  const subtotal = useCartSubtotal();
  const tax = useCartTax();
  const shipping = useCartShipping();
  const total = useCartTotal();
  const { removeItem, updateQuantity, closeCart } = useCartActions();

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeCart();
    };

    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, closeCart]);

  if (!isOpen) return null;

  const isEmpty = items.length === 0;

  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
        onClick={closeCart}
        aria-hidden="true"
      />
      <aside
        className="fixed right-0 top-0 z-50 h-full w-full max-w-sm md:max-w-md bg-white shadow-xl flex flex-col"
        role="dialog"
        aria-label="Carrito de compra"
        aria-modal="true"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Carrito ({items.length})</h2>
          <button
            onClick={closeCart}
            className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-colors"
            aria-label="Cerrar carrito"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto p-4">
          {isEmpty ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <ShoppingBag className="h-16 w-16 text-gray-300 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Tu carrito está vacío</h3>
              <p className="text-gray-500 mb-6">Añade productos para empezar tu compra</p>
              <Link href="/products">
                <Button className="w-full sm:w-auto">
                  <ShoppingBag className="h-4 w-4 mr-2" />
                  Continuar comprando
                </Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item) => (
                <div key={item.id} className="flex gap-3">
                  <div className="relative h-20 w-20 flex-shrink-0 rounded-lg overflow-hidden bg-gray-100">
                    <Image
                      src={item.product.images[0]?.url || "https://via.placeholder.com/80"}
                      alt={item.product.name}
                      fill
                      className="object-cover"
                      sizes="80px"
                    />
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col">
                    <h4 className="font-medium text-gray-900 truncate">{item.product.name}</h4>
                    {item.variant && (
                      <p className="text-sm text-gray-500">{item.variant.name}</p>
                    )}
                    <p className="font-semibold text-gray-900 mt-1">
                      {formatCurrency(item.variant?.price || item.product.price)}
                    </p>
                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          disabled={item.quantity <= 1}
                          className="p-2 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                          aria-label="Disminuir cantidad"
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                        <span className="px-3 text-sm font-medium w-10 text-center">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          disabled={item.quantity >= (item.variant?.stock || item.product.stock)}
                          className="p-2 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                          aria-label="Aumentar cantidad"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>
                      <button
                        onClick={() => removeItem(item.id)}
                        className="text-gray-400 hover:text-destructive transition-colors p-1"
                        aria-label="Eliminar producto"
                      >
                        <Trash2 className="h-5 w-5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {!isEmpty && (
          <div className="border-t border-gray-200 p-4 space-y-4">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Subtotal</span>
                <span className="font-medium text-gray-900">{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Impuestos (21%)</span>
                <span className="font-medium text-gray-900">{formatCurrency(tax)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Envío</span>
                <span className="font-medium text-gray-900">
                  {shipping === 0 ? 'Gratis' : formatCurrency(shipping)}
                </span>
              </div>
              {subtotal > 0 && subtotal < 50 && (
                <p className="text-xs text-primary bg-primary/10 px-2 py-1 rounded">
                  Añade {formatCurrency(50 - subtotal)} más para envío gratis
                </p>
              )}
            </div>
            <div className="border-t border-gray-200 pt-3">
              <div className="flex justify-between text-lg font-bold mb-3">
                <span>Total</span>
                <span>{formatCurrency(total)}</span>
              </div>
              <Link href="/checkout" onClick={closeCart}>
                <Button className="w-full" size="lg">
                  Proceder al pago
                </Button>
              </Link>
              <Button variant="outline" className="w-full" onClick={closeCart}>
                Seguir comprando
              </Button>
            </div>
          </div>
        )}
      </aside>
    </>
  );
}