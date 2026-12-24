"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { useShopCatalog } from "@/lib/hooks/useShopCatalog";
import type { CategoryProduct } from "@/lib/types/landing";
import { ProductCard } from "@/components/product/ProductCard";
import {
  ShopFilters,
  type FilterState,
  type SortMode,
} from "@/components/shop/ShopFilters";
import { ProductGridSkeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/utils/cn";
import { useQuickAdd } from "@/components/product/QuickAddContext";

function sortProducts(
  prods: CategoryProduct[],
  mode: SortMode
): CategoryProduct[] {
  const arr = [...prods];
  if (mode === "priority")
    return arr.sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999));
  if (mode === "price-asc")
    return arr.sort((a, b) => (a.minPrice ?? 0) - (b.minPrice ?? 0));
  if (mode === "price-desc")
    return arr.sort((a, b) => (b.minPrice ?? 0) - (a.minPrice ?? 0));
  if (mode === "name-asc")
    return arr.sort((a, b) => a.name.localeCompare(b.name));
  if (mode === "name-desc")
    return arr.sort((a, b) => b.name.localeCompare(a.name));
  return arr;
}

function productPasses(
  prod: CategoryProduct,
  filters: FilterState,
  categoryId: string
): boolean {
  const min = prod.minPrice ?? 0;
  const max = prod.maxPrice ?? min;
  if (min > filters.maxPrice || max < filters.minPrice) return false;

  if (filters.categories.size > 0 && !filters.categories.has(categoryId)) {
    return false;
  }

  if (filters.sizes.size > 0) {
    const weights = (prod.variants || []).map((v) => v.weight).filter(Boolean);
    if (!weights.some((w) => w && filters.sizes.has(w))) return false;
  }

  if (filters.badges.size > 0) {
    const pb = prod.badges || [];
    if (![...filters.badges].some((b) => pb.includes(b))) return false;
  }

  return true;
}

export function ShopPageClient() {
  const searchParams = useSearchParams();
  const urlCat = searchParams.get("category");
  const { data, loading, error } = useShopCatalog();
  const { openQuickAdd } = useQuickAdd();

  const [sortMode, setSortMode] = useState<SortMode>("priority");
  const [filters, setFilters] = useState<FilterState>({
    minPrice: 0,
    maxPrice: 2000,
    categories: new Set(),
    sizes: new Set(),
    badges: new Set(),
  });
  const [priceReady, setPriceReady] = useState(false);
  const [mobFilterOpen, setMobFilterOpen] = useState(false);

  // Sync price max + URL category once catalog loads
  useEffect(() => {
    if (loading || !data.categories.length) return;
    setFilters((prev) => {
      const next = { ...prev, maxPrice: data.priceMax };
      if (urlCat && prev.categories.size === 0) {
        const matched = data.categories.find(
          (c) =>
            c.id === urlCat ||
            c.name.toLowerCase() === urlCat.toLowerCase()
        );
        if (matched) {
          next.categories = new Set([matched.id]);
        }
      }
      return next;
    });
    setPriceReady(true);
  }, [loading, data.categories, data.priceMax, urlCat]);

  const sizes = useMemo(() => {
    const set = new Set<string>();
    data.categories.forEach((cat) =>
      cat.products.forEach((p) =>
        (p.variants || []).forEach((v) => {
          if (v.weight) set.add(v.weight);
        })
      )
    );
    return Array.from(set).sort();
  }, [data.categories]);

  const clearFilters = useCallback(() => {
    setFilters({
      minPrice: 0,
      maxPrice: data.priceMax || 2000,
      categories: new Set(),
      sizes: new Set(),
      badges: new Set(),
    });
  }, [data.priceMax]);

  const sections = useMemo(() => {
    const out: {
      catName: string;
      catId: string;
      products: CategoryProduct[];
    }[] = [];
    data.categories.forEach((cat) => {
      const filtered = cat.products.filter((p) =>
        productPasses(p, filters, cat.id)
      );
      const sorted = sortProducts(filtered, sortMode);
      if (sorted.length)
        out.push({ catName: cat.name, catId: cat.id, products: sorted });
    });
    if (filters.categories.size > 0) {
      return out.filter((s) => filters.categories.has(s.catId));
    }
    return out;
  }, [data.categories, filters, sortMode]);

  const totalCount = sections.reduce((s, c) => s + c.products.length, 0);

  const hasActiveFilters =
    filters.categories.size > 0 ||
    filters.sizes.size > 0 ||
    filters.badges.size > 0 ||
    filters.minPrice > 0 ||
    (priceReady && filters.maxPrice < data.priceMax);

  const activeCategoryName =
    filters.categories.size === 1
      ? data.categories.find((c) => filters.categories.has(c.id))?.name
      : null;

  useEffect(() => {
    if (mobFilterOpen) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobFilterOpen]);

  if (error) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center p-8 text-center">
        <p className="text-lg font-semibold mb-2">Couldn’t load the shop</p>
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
    <div className="sp-root bg-[#f7f7f7] min-h-[60vh] pb-16">
      {/* Header */}
      <div className="bg-white border-b border-[var(--border-subtle)]">
        <div className="max-w-[1280px] mx-auto px-4 py-8 md:py-10">
          <nav className="text-sm text-[var(--text-light)] mb-2 flex items-center gap-1.5">
            <Link href="/" className="hover:text-[var(--brand-primary)]">
              Home
            </Link>
            <span>/</span>
            <span className="text-[var(--text-primary)] font-medium">
              {activeCategoryName || "Shop"}
            </span>
          </nav>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#111] tracking-tight">
            {activeCategoryName || "All Products"}
          </h1>
          <p className="mt-1.5 text-sm text-[var(--text-light)]">
            {activeCategoryName
              ? `${totalCount} product${totalCount !== 1 ? "s" : ""} in this category`
              : "Explore our full range of authentic handcrafted pickles"}
          </p>
        </div>
      </div>

      {/* Controls bar */}
      <div className="sticky top-[var(--header-height-desktop)] max-md:top-[var(--navbar-height-mobile)] z-20 bg-[#f7f7f7]/95 backdrop-blur-sm border-b border-[var(--border-subtle)]">
        <div className="max-w-[1280px] mx-auto px-4 py-3 flex items-center gap-3 flex-wrap">
          <button
            type="button"
            onClick={() => setMobFilterOpen(true)}
            className={cn(
              "md:hidden flex items-center gap-2 px-4 py-2 rounded-full border text-sm font-semibold transition-colors",
              hasActiveFilters
                ? "bg-[var(--brand-primary)] border-[var(--brand-primary)] text-white"
                : "bg-white border-[var(--border-subtle)] text-[var(--text-secondary)]"
            )}
          >
            ⚙ Filters{hasActiveFilters ? " ✓" : ""}
          </button>
          <span className="text-sm text-[var(--text-secondary)]">
            {loading ? (
              "Loading…"
            ) : (
              <>
                <strong>{totalCount}</strong> product
                {totalCount !== 1 ? "s" : ""}
              </>
            )}
          </span>
          <div className="ml-auto flex items-center gap-2">
            <span className="text-sm text-[var(--text-light)] hidden sm:inline">
              Sort:
            </span>
            <select
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value as SortMode)}
              className="pl-3 pr-8 py-2 rounded-[10px] border-[1.5px] border-[var(--border-subtle)] bg-white text-sm font-semibold text-[var(--text-primary)] outline-none focus:border-[var(--brand-primary)] cursor-pointer"
            >
              <option value="priority">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="name-asc">Name: A–Z</option>
              <option value="name-desc">Name: Z–A</option>
            </select>
          </div>
        </div>
      </div>

      {/* Layout */}
      <div className="max-w-[1280px] mx-auto px-4 pt-6 flex gap-6 items-start">
        {/* Desktop sidebar */}
        <aside className="hidden md:block w-[280px] shrink-0 sticky top-28">
          {loading ? (
            <div className="bg-white rounded-2xl border border-[var(--border-subtle)] p-5 space-y-4 animate-pulse">
              <div className="h-5 bg-[var(--surface-light)] rounded w-24" />
              <div className="h-4 bg-[var(--surface-light)] rounded w-full" />
              <div className="h-4 bg-[var(--surface-light)] rounded w-3/4" />
              <div className="h-4 bg-[var(--surface-light)] rounded w-full" />
            </div>
          ) : (
            <ShopFilters
              categories={data.categories}
              sizes={sizes}
              priceMax={data.priceMax}
              filters={filters}
              onChange={setFilters}
              onClear={clearFilters}
            />
          )}
        </aside>

        {/* Grid */}
        <div className="flex-1 min-w-0">
          {loading ? (
            <ProductGridSkeleton count={8} />
          ) : totalCount === 0 ? (
            <div className="bg-white rounded-2xl border border-[var(--border-subtle)] py-16 px-6 text-center">
              <div className="text-4xl mb-3">🫙</div>
              <h3 className="text-lg font-bold text-[#111] mb-1">
                No products found
              </h3>
              <p className="text-sm text-[var(--text-light)] mb-5">
                Try adjusting your filters.
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="px-5 py-2.5 rounded-xl bg-[var(--brand-primary)] text-white text-sm font-medium"
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : sections.length > 1 ? (
            <div className="space-y-10">
              {sections.map((sec) => (
                <section key={sec.catId}>
                  <h2 className="text-xl font-bold text-[#111] mb-4 flex items-center gap-2">
                    <span className="text-[var(--brand-primary)]">🔥</span>
                    {sec.catName}
                  </h2>
                  <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
                    {sec.products.map((p) => (
                      <ProductCard
                      onAddToCart={openQuickAdd}
                        key={p.id}
                        product={p}
                        categoryName={sec.catName}
                      />
                    ))}
                  </div>
                </section>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
              {sections[0]?.products.map((p) => (
                <ProductCard
                      onAddToCart={openQuickAdd}
                  key={p.id}
                  product={p}
                  categoryName={sections[0].catName}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile filter drawer */}
      {mobFilterOpen && (
        <div
          className="fixed inset-0 z-[3500] md:hidden"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-[3px]"
            onClick={() => setMobFilterOpen(false)}
          />
          <div className="absolute left-0 top-0 bottom-0 w-[300px] max-w-[88vw] bg-white flex flex-col shadow-xl animate-in slide-in-from-left duration-200">
            <div className="h-16 border-b border-[#eee] flex items-center justify-between px-5 shrink-0">
              <span className="text-[17px] font-bold text-[#111]">Filters</span>
              <button
                type="button"
                onClick={() => setMobFilterOpen(false)}
                className="w-9 h-9 rounded-[10px] border border-[#eee] bg-[#f5f5f5] flex items-center justify-center"
                aria-label="Close filters"
              >
                ✕
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              <ShopFilters
                categories={data.categories}
                sizes={sizes}
                priceMax={data.priceMax}
                filters={filters}
                onChange={setFilters}
                onClear={clearFilters}
                className="rounded-none border-0 shadow-none"
              />
            </div>
            <div className="p-4 border-t border-[#eee] shrink-0">
              <button
                type="button"
                onClick={() => setMobFilterOpen(false)}
                className="w-full py-3 rounded-xl bg-[var(--brand-primary)] text-white font-semibold text-sm"
              >
                Show {totalCount} product{totalCount !== 1 ? "s" : ""}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
