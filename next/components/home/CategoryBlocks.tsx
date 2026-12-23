"use client";

import { ProductCard } from "@/components/product/ProductCard";
import type { CategoryDoc, CategoryProduct } from "@/lib/types/landing";

interface CategoryBlocksProps {
  categoryOrder: string[];
  categories: CategoryDoc[];
  onAddToCart?: (productId: string) => void;
}

export function CategoryBlocks({
  categoryOrder,
  categories,
  onAddToCart,
}: CategoryBlocksProps) {
  const byId = new Map(categories.map((c) => [c.id, c]));

  const blocks = categoryOrder
    .map((id) => byId.get(id))
    .filter((c): c is CategoryDoc => {
      if (!c || !c.products) return false;
      return Object.keys(c.products).length > 0;
    });

  if (!blocks.length) return null;

  return (
    <div className="master-categories px-4 pb-16 max-w-[1280px] mx-auto">
      {blocks.map((cat) => {
        const prods = Object.values(cat.products ?? {}).sort((a, b) => {
          const sa = a.sortOrder ?? 999;
          const sb = b.sortOrder ?? 999;
          return sa - sb;
        }) as CategoryProduct[];

        return (
          <section
            key={cat.id}
            id={`block-${cat.id}`}
            className="cat-block-section mb-12 scroll-mt-24"
          >
            <h2 className="section-title text-xl sm:text-2xl font-bold mb-5 flex items-center gap-2">
              {cat.name}
            </h2>
            <div className="cat-block-grid grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
              {prods.map((prod, idx) => (
                <ProductCard
                  key={prod.id}
                  product={prod}
                  categoryName={cat.name}
                  hidden={idx >= 8}
                  onAddToCart={onAddToCart}
                />
              ))}
            </div>
            {prods.length > 8 && (
              <div className="mt-4 text-center">
                <a
                  href={`/shop?category=${encodeURIComponent(cat.id)}`}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--brand-primary)] hover:underline"
                >
                  View all {prods.length} in {cat.name} →
                </a>
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
