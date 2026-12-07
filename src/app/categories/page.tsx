import { Metadata } from "next";
import { Suspense } from "react";
import { getCategories } from "@/lib/catalog";
import { CategoriesPage } from "./CategoriesPage";
import { CategoryGridSkeleton, Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Categorías",
  description:
    "Explora nuestras categorías de productos. Encuentra fácilmente lo que buscas navegando por nuestras secciones.",
};

/**
 * Categories route (Server Component).
 * Fetches `/categories` from the Laravel API with ISR (revalidate: 300)
 * and streams the grid via <Suspense>.
 */
async function CategoriesGrid() {
  const categories = await getCategories();
  return <CategoriesPage categories={categories} />;
}

export default function CategoriesPageRoute() {
  return (
    <Suspense
      fallback={
        <div className="py-8 lg:py-12">
          <div className="container space-y-10">
            <div className="mx-auto space-y-2 text-center">
              <Skeleton className="mx-auto h-9 w-48" />
              <Skeleton className="mx-auto h-5 w-96 max-w-full" />
            </div>
            <CategoryGridSkeleton count={6} />
          </div>
        </div>
      }
    >
      <CategoriesGrid />
    </Suspense>
  );
}
