"use client";

import { useState } from "react";
import { Minus, Plus, ShoppingBag, Heart, Truck, Shield, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn, formatCurrency } from "@/lib/utils";
import { useCartStore } from "@/lib/cart-store";
import type { Product, ProductVariant } from "@/types";

interface ProductPurchaseProps {
  product: Product;
}

/**
 * Interactive purchase panel for the product detail page.
 * Keeps the page itself as a Server Component; only this panel hydrates.
 */
export function ProductPurchase({ product }: ProductPurchaseProps) {
  const addItem = useCartStore((state) => state.addItem);
  const [quantity, setQuantity] = useState(1);
  const [selectedVariantId, setSelectedVariantId] = useState<string | undefined>(
    product.variants?.[0]?.id
  );
  const [isAdding, setIsAdding] = useState(false);

  const selectedVariant = product.variants?.find((v) => v.id === selectedVariantId);
  const price = selectedVariant?.price ?? product.price;
  const stock = selectedVariant?.stock ?? product.stock;
  const outOfStock = stock <= 0 || !product.isActive;

  const handleAddToCart = () => {
    setIsAdding(true);
    addItem(product, selectedVariant, quantity);
    toast.success(`${product.name} añadido al carrito`, {
      description: `${quantity} × ${formatCurrency(price)}`,
    });
    setIsAdding(false);
    setQuantity(1);
  };

  const increment = () => setQuantity((q) => Math.min(q + 1, Math.max(stock, 1)));
  const decrement = () => setQuantity((q) => Math.max(1, q - 1));

  return (
    <div className="space-y-6">
      {/* Variants */}
      {product.variants && product.variants.length > 1 && (
        <div>
          <p className="text-sm font-medium text-gray-900 mb-2">Opción</p>
          <div className="flex flex-wrap gap-2">
            {product.variants.map((variant: ProductVariant) => (
              <button
                key={variant.id}
                type="button"
                onClick={() => setSelectedVariantId(variant.id)}
                className={cn(
                  "rounded-lg border px-4 py-2 text-sm font-medium transition-colors",
                  selectedVariantId === variant.id
                    ? "border-primary bg-primary/5 text-primary"
                    : "border-gray-200 text-gray-700 hover:border-gray-300",
                  variant.stock <= 0 && "opacity-50 cursor-not-allowed"
                )}
                disabled={variant.stock <= 0}
              >
                {variant.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Stock status */}
      <div className="flex items-center gap-2 text-sm">
        <span
          className={cn(
            "inline-block h-2.5 w-2.5 rounded-full",
            outOfStock ? "bg-gray-400" : "bg-green-500"
          )}
          aria-hidden="true"
        />
        <span className={outOfStock ? "text-gray-500" : "text-green-700"}>
          {outOfStock
            ? "Producto agotado"
            : stock <= 5
              ? `¡Solo quedan ${stock} unidades!`
              : "En stock · Envío en 24-48h"}
        </span>
      </div>

      {/* Quantity + Add to cart */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden h-12 shrink-0">
          <button
            type="button"
            onClick={decrement}
            disabled={quantity <= 1 || outOfStock}
            className="px-4 h-full hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            aria-label="Disminuir cantidad"
          >
            <Minus className="h-4 w-4" aria-hidden="true" />
          </button>
          <span
            className="w-12 text-center text-sm font-medium"
            aria-live="polite"
            aria-label={`Cantidad: ${quantity}`}
          >
            {quantity}
          </span>
          <button
            type="button"
            onClick={increment}
            disabled={outOfStock || quantity >= stock}
            className="px-4 h-full hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            aria-label="Aumentar cantidad"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <Button
          size="lg"
          className="flex-1 h-12"
          onClick={handleAddToCart}
          disabled={outOfStock || isAdding}
        >
          <ShoppingBag className="mr-2 h-5 w-5" aria-hidden="true" />
          {outOfStock
            ? "Agotado"
            : `Añadir al carrito · ${formatCurrency(price * quantity)}`}
        </Button>

        <Button
          size="lg"
          variant="outline"
          className="h-12 sm:w-12"
          aria-label="Añadir a favoritos"
        >
          <Heart className="h-5 w-5" aria-hidden="true" />
        </Button>
      </div>

      {/* Benefits */}
      <ul className="grid grid-cols-1 sm:grid-cols-3 gap-3 border-t border-gray-200 pt-6">
        {[
          { icon: Truck, text: "Envío gratis +50€" },
          { icon: Shield, text: "Pago 100% seguro" },
          { icon: RotateCcw, text: "Devolución 30 días" },
        ].map((benefit) => (
          <li key={benefit.text} className="flex items-center gap-2 text-sm text-gray-600">
            <benefit.icon className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
            {benefit.text}
          </li>
        ))}
      </ul>
    </div>
  );
}
