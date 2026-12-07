"use client";

import { useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import type { ProductImage } from "@/types";

interface ProductGalleryProps {
  images: ProductImage[];
  alt: string;
}

/**
 * Client gallery: main image + thumbnails.
 * The main image container uses a fixed aspect-square to avoid CLS.
 */
export function ProductGallery({ images, alt }: ProductGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(() => {
    const primary = images.findIndex((img) => img.isPrimary);
    return primary >= 0 ? primary : 0;
  });

  if (images.length === 0) {
    return (
      <div className="aspect-square w-full rounded-xl bg-gray-100 flex items-center justify-center">
        <span className="text-gray-400 text-sm">Sin imagen disponible</span>
      </div>
    );
  }

  const active = images[activeIndex] ?? images[0];

  return (
    <div className="space-y-3">
      <div className="aspect-square w-full overflow-hidden rounded-xl border border-gray-200 bg-gray-100">
        <Image
          src={active.url}
          alt={active.alt ?? alt}
          className="h-full w-full object-cover"
          width={800}
          height={800}
          priority
          sizes="(max-width: 768px) 100vw, 50vw"
        />
      </div>

      {images.length > 1 && (
        <div className="grid grid-cols-5 gap-2" role="tablist" aria-label="Imágenes del producto">
          {images.map((image, index) => (
            <button
              key={image.id}
              type="button"
              role="tab"
              aria-selected={index === activeIndex}
              aria-label={`Ver imagen ${index + 1}`}
              onClick={() => setActiveIndex(index)}
              className={cn(
                "aspect-square overflow-hidden rounded-lg border-2 transition-colors",
                index === activeIndex
                  ? "border-primary"
                  : "border-transparent hover:border-gray-300"
              )}
            >
              <Image
                src={image.url}
                alt={image.alt ?? `${alt} ${index + 1}`}
                className="h-full w-full object-cover"
                width={120}
                height={120}
                sizes="120px"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
