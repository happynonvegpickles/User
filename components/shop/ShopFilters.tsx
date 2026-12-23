"use client";

import { BADGES } from "@/lib/constants/badges";
import type { ShopCategory } from "@/lib/hooks/useShopCatalog";
import { cn } from "@/lib/utils/cn";

export type SortMode =
  | "priority"
  | "price-asc"
  | "price-desc"
  | "name-asc"
  | "name-desc";

export interface FilterState {
  minPrice: number;
  maxPrice: number;
  categories: Set<string>;
  sizes: Set<string>;
  badges: Set<string>;
}

interface ShopFiltersProps {
  categories: ShopCategory[];
  sizes: string[];
  priceMax: number;
  filters: FilterState;
  onChange: (next: FilterState) => void;
  onClear: () => void;
  /** Compact mode for mobile drawer */
  className?: string;
}

function Section({
  title,
  children,
  defaultOpen = true,
}: {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  return (
    <details open={defaultOpen} className="border-b border-[#f5f5f5] group">
      <summary className="list-none flex items-center justify-between px-5 py-3.5 cursor-pointer hover:bg-[#fafafa] select-none [&::-webkit-details-marker]:hidden">
        <span className="text-sm font-semibold text-[#222]">{title}</span>
        <span className="text-xs text-[#999] transition-transform group-open:rotate-180">
          ▼
        </span>
      </summary>
      <div className="px-5 pb-4 pt-1">{children}</div>
    </details>
  );
}

export function ShopFilters({
  categories,
  sizes,
  priceMax,
  filters,
  onChange,
  onClear,
  className,
}: ShopFiltersProps) {
  const toggleSet = (key: "categories" | "sizes" | "badges", value: string) => {
    const next = new Set(filters[key]);
    if (next.has(value)) next.delete(value);
    else next.add(value);
    onChange({ ...filters, [key]: next });
  };

  const hasActive =
    filters.categories.size > 0 ||
    filters.sizes.size > 0 ||
    filters.badges.size > 0 ||
    filters.minPrice > 0 ||
    filters.maxPrice < priceMax;

  return (
    <div
      className={cn(
        "bg-white rounded-2xl border border-[var(--border-subtle)] overflow-hidden shadow-light",
        className
      )}
    >
      <div className="flex items-center justify-between px-5 py-4 border-b border-[#eee]">
        <h3 className="text-base font-bold text-[#111]">Filters</h3>
        {hasActive && (
          <button
            type="button"
            onClick={onClear}
            className="text-xs font-semibold text-[var(--brand-primary)] hover:underline"
          >
            Clear all
          </button>
        )}
      </div>

      <Section title="Category">
        <div className="flex flex-col gap-0.5">
          {categories.map((cat) => {
            const checked = filters.categories.has(cat.id);
            return (
              <label
                key={cat.id}
                className="flex items-center gap-3 py-2 cursor-pointer hover:bg-[#fafafa] rounded-lg px-1 -mx-1"
              >
                <input
                  type="checkbox"
                  className="sr-only peer"
                  checked={checked}
                  onChange={() => toggleSet("categories", cat.id)}
                />
                <span
                  className={cn(
                    "w-4 h-4 rounded border-2 flex items-center justify-center text-[10px] shrink-0 transition-colors",
                    checked
                      ? "bg-[var(--brand-primary)] border-[var(--brand-primary)] text-white"
                      : "border-[#ccc] bg-white"
                  )}
                >
                  {checked ? "✓" : ""}
                </span>
                <span className="text-sm text-[#333] flex-1">{cat.name}</span>
                <span className="text-xs text-[#999]">{cat.products.length}</span>
              </label>
            );
          })}
        </div>
      </Section>

      {sizes.length > 0 && (
        <Section title="Size">
          <div className="flex flex-wrap gap-2">
            {sizes.map((sz) => {
              const active = filters.sizes.has(sz);
              return (
                <button
                  key={sz}
                  type="button"
                  onClick={() => toggleSet("sizes", sz)}
                  className={cn(
                    "px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors",
                    active
                      ? "bg-[var(--brand-primary)] border-[var(--brand-primary)] text-white"
                      : "bg-white border-[var(--border-subtle)] text-[#333] hover:border-[var(--brand-primary)]"
                  )}
                >
                  {sz}
                </button>
              );
            })}
          </div>
        </Section>
      )}

      <Section title="Badges">
        <div className="flex flex-col gap-0.5">
          {BADGES.map((b) => {
            const checked = filters.badges.has(b.key);
            return (
              <label
                key={b.key}
                className="flex items-center gap-3 py-2 cursor-pointer hover:bg-[#fafafa] rounded-lg px-1 -mx-1"
              >
                <input
                  type="checkbox"
                  className="sr-only peer"
                  checked={checked}
                  onChange={() => toggleSet("badges", b.key)}
                />
                <span
                  className={cn(
                    "w-4 h-4 rounded border-2 flex items-center justify-center text-[10px] shrink-0 transition-colors",
                    checked
                      ? "bg-[var(--brand-primary)] border-[var(--brand-primary)] text-white"
                      : "border-[#ccc] bg-white"
                  )}
                >
                  {checked ? "✓" : ""}
                </span>
                <span className="text-sm text-[#333]">
                  {b.icon} {b.label}
                </span>
              </label>
            );
          })}
        </div>
      </Section>

      <Section title="Price">
        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm font-semibold text-[#222]">
            <span>₹{filters.minPrice}</span>
            <span className="text-[#999] font-normal">–</span>
            <span>₹{filters.maxPrice}</span>
          </div>
          <div className="space-y-2">
            <label className="block text-xs text-[#666]">
              Min
              <input
                type="range"
                min={0}
                max={priceMax}
                step={10}
                value={filters.minPrice}
                onChange={(e) => {
                  const v = Math.min(Number(e.target.value), filters.maxPrice);
                  onChange({ ...filters, minPrice: v });
                }}
                className="w-full accent-[var(--brand-primary)] mt-1"
              />
            </label>
            <label className="block text-xs text-[#666]">
              Max
              <input
                type="range"
                min={0}
                max={priceMax}
                step={10}
                value={filters.maxPrice}
                onChange={(e) => {
                  const v = Math.max(Number(e.target.value), filters.minPrice);
                  onChange({ ...filters, maxPrice: v });
                }}
                className="w-full accent-[var(--brand-primary)] mt-1"
              />
            </label>
          </div>
        </div>
      </Section>
    </div>
  );
}
