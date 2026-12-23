import type { Metadata } from "next";
import { Suspense } from "react";
import { ShopPageClient } from "@/components/shop/ShopPageClient";
import { ProductGridSkeleton } from "@/components/ui/Skeleton";

export const metadata: Metadata = {
  title: "Shop",
  description:
    "Browse our full range of authentic handcrafted non-veg pickles. Filter by category, size, and more.",
};

function ShopFallback() {
  return (
    <div className="bg-[#f7f7f7] min-h-[60vh] pb-16">
      <div className="max-w-[1280px] mx-auto px-4 py-10">
        <div className="h-8 w-48 bg-white rounded animate-pulse mb-2" />
        <div className="h-4 w-72 bg-white/80 rounded animate-pulse" />
      </div>
      <div className="max-w-[1280px] mx-auto px-4 pt-6">
        <ProductGridSkeleton count={8} />
      </div>
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense fallback={<ShopFallback />}>
      <ShopPageClient />
    </Suspense>
  );
}
