"use client";

import Link from "next/link";
import Image from "next/image";
import { getBadge } from "@/lib/constants/badges";
import type { CategoryProduct } from "@/lib/types/landing";
import { cn } from "@/lib/utils/cn";
import { useQuickAdd } from "@/components/product/QuickAddContext";

const PLACEHOLDER = "https://placehold.co/400x500?text=Pickle";

interface ProductCardProps {
  product: CategoryProduct;
  categoryName?: string;
  className?: string;
  /** Hide if beyond first N in a category block (original shows 6 then "more") */
  hidden?: boolean;
  onAddToCart?: (productId: string) => void;
}

function formatPrice(min?: number, max?: number): string {
  if (min == null && max == null) return "—";
  if (min != null && max != null && min !== max) {
    return `₹${min.toLocaleString("en-IN")} – ₹${max.toLocaleString("en-IN")}`;
  }
  const p = min ?? max ?? 0;
  return `₹${p.toLocaleString("en-IN")}`;
}

export function ProductCard({
  product,
  categoryName,
  className,
  hidden,
  onAddToCart,
}: ProductCardProps) {
  const href = `/product/${product.id}`;
  const badges = product.badges ?? [];
  const { openQuickAdd } = useQuickAdd();

  return (
    <div
      className={cn(
        "product-card group relative flex flex-col bg-white rounded-2xl border border-[var(--border-subtle)] overflow-hidden shadow-light hover:shadow-premium transition-all duration-200 cursor-pointer",
        hidden && "hidden",
        className
      )}
    >
      <Link href={href} className="flex flex-col flex-1 min-h-0">
        <div className="product-img-wrapper relative aspect-[4/5] bg-[var(--surface-light)] overflow-hidden">
          {badges.length > 0 && (
            <div className="absolute top-2 left-2 z-10 flex flex-wrap gap-1 max-w-[90%]">
              {badges.slice(0, 3).map((key) => {
                const b = getBadge(key);
                if (!b) return null;
                return (
                  <span
                    key={key}
                    className={cn(
                      "inline-flex items-center gap-0.5 text-[10px] sm:text-xs font-semibold px-2 py-0.5 rounded-full bg-white/95 shadow-sm border border-black/5",
                      b.cls
                    )}
                  >
                    <span>{b.icon}</span>
                    <span className="hidden sm:inline">{b.label}</span>
                  </span>
                );
              })}
            </div>
          )}
          <Image
            src={product.image || PLACEHOLDER}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
            loading="lazy"
          />
        </div>

        <div className="product-info flex flex-col flex-1 p-3 sm:p-4 gap-1">
          {categoryName && (
            <div className="text-xs font-medium text-[var(--text-light)] flex items-center gap-1">
              <span className="text-amber-500">★</span>
              {categoryName}
            </div>
          )}
          <h4 className="product-card-title text-sm sm:text-base font-semibold text-[var(--text-primary)] line-clamp-2 leading-snug">
            {product.name}
          </h4>
          <div className="product-card-price mt-auto pt-1 text-base sm:text-lg font-bold text-[var(--brand-primary)]">
            {formatPrice(product.minPrice, product.maxPrice)}
          </div>
        </div>
      </Link>

      <div className="px-3 sm:px-4 pb-3 sm:pb-4">
        <button
          type="button"
          className="product-view-btn w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-[var(--text-primary)] text-white text-sm font-medium hover:bg-[var(--brand-primary)] transition-colors"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            if (onAddToCart) onAddToCart(product.id);
            else openQuickAdd(product.id);
          }}
        >
          <span aria-hidden>🛒</span>
          Add to Cart
        </button>
      </div>
    </div>
  );
}
