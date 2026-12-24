"use client";

import { useLanding } from "@/lib/hooks/useLanding";
import { HeroSlider } from "@/components/home/HeroSlider";
import { ComboSection } from "@/components/home/ComboSection";
import { CategoryCircles } from "@/components/home/CategoryCircles";
import { CategoryBlocks } from "@/components/home/CategoryBlocks";
import { PromoPopup } from "@/components/home/PromoPopup";
import { ProductCard } from "@/components/product/ProductCard";
import {
  HeroSkeleton,
  ProductGridSkeleton,
} from "@/components/ui/Skeleton";
import { useQuickAdd } from "@/components/product/QuickAddContext";

export function HomePageClient() {
  const { data, loading, error } = useLanding();
  const { openQuickAdd } = useQuickAdd();

  if (error) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center p-8 text-center">
        <p className="text-lg font-semibold text-[var(--text-primary)] mb-2">
          Couldn’t load the storefront
        </p>
        <p className="text-sm text-[var(--text-light)] max-w-md">{error}</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-6 px-5 py-2.5 rounded-xl bg-[var(--brand-primary)] text-white text-sm font-medium"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="lp-root pb-8">
      {/* Hero */}
      {loading ? (
        <div className="w-full">
          <HeroSkeleton />
        </div>
      ) : data.heroEnabled && data.heroSlides.length > 0 ? (
        <HeroSlider slides={data.heroSlides} />
      ) : null}

      <div className="container max-w-[1280px] mx-auto px-4">
        {/* Top Selling */}
        <section className="section-spacer py-10 md:py-12">
          <h2 className="section-title text-xl sm:text-2xl font-bold mb-6 flex items-center gap-2">
            <span className="text-[var(--brand-primary)]" aria-hidden>
              🔥
            </span>
            Top Selling Pickles
          </h2>
          {loading ? (
            <ProductGridSkeleton count={4} />
          ) : data.topSelling.length > 0 ? (
            <div className="product-grid grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
              {data.topSelling.map((p) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  onAddToCart={openQuickAdd}
                />
              ))}
            </div>
          ) : (
            <p className="text-[var(--text-light)] text-sm italic py-8 text-center">
              More amazing products coming soon!
            </p>
          )}
        </section>
      </div>

      {/* Combo */}
      {!loading && data.activeCombo && (
        <ComboSection
          combo={data.activeCombo}
          productsMap={data.productsMap}
        />
      )}

      {/* Category circles */}
      {!loading && data.categories.length > 0 && (
        <CategoryCircles categories={data.categories} />
      )}

      {/* Per-category product grids */}
      {!loading && (
        <CategoryBlocks
          categoryOrder={data.categoryOrder}
          categories={data.categories}
          onAddToCart={openQuickAdd}
        />
      )}

      {loading && (
        <div className="px-4 max-w-[1280px] mx-auto space-y-10 pb-16">
          <ProductGridSkeleton count={4} />
          <ProductGridSkeleton count={4} />
        </div>
      )}

      {/* Promo popup */}
      {!loading && data.promo && <PromoPopup config={data.promo} />}
    </div>
  );
}
