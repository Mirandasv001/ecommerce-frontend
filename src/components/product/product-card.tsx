"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { Heart, ShoppingBag, Star } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn, formatCurrency } from "@/lib/utils";
import { useCartStore } from "@/lib/cart-store";
import type { Product } from "@/types";

interface ProductCardProps {
  product: Product;
  className?: string;
  /** Renders a compact horizontal layout (used on listing views). */
  variant?: "grid" | "list";
}

export function ProductCard({ product, className, variant = "grid" }: ProductCardProps) {
  const addItem = useCartStore((state) => state.addItem);
  const [isAdding, setIsAdding] = useState(false);

  const primaryImage =
    product.images.find((img) => img.isPrimary)?.url ?? product.images[0]?.url;

  const hasDiscount =
    typeof product.compareAtPrice === "number" && product.compareAtPrice > product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.compareAtPrice! - product.price) / product.compareAtPrice!) * 100)
    : 0;

  const outOfStock = product.stock <= 0 || !product.isActive;

  const handleAddToCart = () => {
    if (outOfStock) return;
    setIsAdding(true);
    // Envía el producto real tipado al store de Zustand
    addItem(product);
    toast.success(`${product.name} añadido al carrito`, {
      description: formatCurrency(product.price),
    });
    setIsAdding(false);
  };

  const badge = outOfStock
    ? { label: "Agotado", className: "bg-gray-500" }
    : hasDiscount
      ? { label: `-${discountPercent}%`, className: "bg-destructive" }
      : product.isFeatured
        ? { label: "Destacado", className: "bg-primary" }
        : null;

  return (
    <Card
      className={cn(
        "group overflow-hidden transition-shadow hover:shadow-lg",
        variant === "list" && "flex flex-row",
        className
      )}
    >
      <div
        className={cn(
          "relative overflow-hidden bg-gray-100",
          variant === "grid" ? "aspect-square" : "aspect-square w-32 sm:w-40 shrink-0"
        )}
      >
        <Link
          href={`/products/${product.slug}`}
          className="absolute inset-0"
          aria-label={`Ver ${product.name}`}
        >
          {primaryImage ? (
            <Image
              src={primaryImage}
              alt={product.images.find((img) => img.isPrimary)?.alt ?? product.name}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              width={400}
              height={400}
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <ShoppingBag className="h-12 w-12 text-gray-300" aria-hidden="true" />
            </div>
          )}
        </Link>

        {badge && (
          <span
            className={cn(
              "absolute left-3 top-3 rounded-full px-2.5 py-0.5 text-xs font-bold text-white",
              badge.className
            )}
          >
            {badge.label}
          </span>
        )}

        <button
          type="button"
          className="absolute right-3 top-3 rounded-full bg-white/90 p-2 text-gray-600 backdrop-blur transition-colors hover:text-primary hover:bg-white"
          aria-label={`Añadir ${product.name} a favoritos`}
        >
          <Heart className="h-4 w-4" />
        </button>
      </div>

      <CardContent className={cn("p-4", variant === "list" && "flex flex-1 flex-col justify-between")}>
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
            {product.category.name}
          </p>
          <h3 className="mt-1 font-semibold text-gray-900 line-clamp-2">
            <Link href={`/products/${product.slug}`} className="hover:text-primary transition-colors">
              {product.name}
            </Link>
          </h3>

          {typeof product.rating === "number" && (
            <div className="mt-1.5 flex items-center gap-1.5">
              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" aria-hidden="true" />
              <span className="text-sm font-medium text-gray-700">
                {product.rating.toFixed(1)}
              </span>
              {typeof product.reviewsCount === "number" && (
                <span className="text-sm text-gray-400">({product.reviewsCount})</span>
              )}
            </div>
          )}
        </div>

        <div className="mt-3">
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-bold text-gray-900">
              {formatCurrency(product.price)}
            </span>
            {hasDiscount && (
              <span className="text-sm text-gray-400 line-through">
                {formatCurrency(product.compareAtPrice!)}
              </span>
            )}
          </div>

          <Button
            className="mt-3 w-full"
            onClick={handleAddToCart}
            disabled={outOfStock || isAdding}
            aria-label={`Añadir ${product.name} al carrito`}
          >
            <ShoppingBag className="mr-2 h-4 w-4" aria-hidden="true" />
            {outOfStock ? "Agotado" : "Añadir al carrito"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
