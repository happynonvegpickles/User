"use client";

import type { CategoryDoc } from "@/lib/types/landing";
import { cn } from "@/lib/utils/cn";

interface CategoryCirclesProps {
  categories: CategoryDoc[];
}

export function CategoryCircles({ categories }: CategoryCirclesProps) {
  if (!categories.length) return null;

  const scrollTo = (id: string) => {
    const el = document.getElementById(`block-${id}`);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section className="section-spacer py-8 md:py-10 px-4">
      <h2 className="section-title text-xl sm:text-2xl font-bold text-center mb-6 flex items-center justify-center gap-2">
        Browse Categories
      </h2>
      <div className="flex justify-center">
        <div
          className={cn(
            "category-scroll flex gap-6 sm:gap-8 overflow-x-auto pb-4 px-1",
            "justify-center flex-wrap scrollbar-none"
          )}
          style={{ scrollbarWidth: "none" }}
        >
          {categories.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => scrollTo(c.id)}
              className="category-circle-item flex flex-col items-center gap-3 min-w-[120px] sm:min-w-[140px] cursor-pointer group"
            >
              <div className="category-circle w-[120px] h-[120px] sm:w-[140px] sm:h-[140px] md:w-[160px] md:h-[160px] rounded-full border-[3px] border-transparent overflow-hidden bg-white p-1 shadow-[0_4px_14px_rgba(0,0,0,0.07)] transition-all duration-200 group-hover:border-[var(--brand-primary)] group-hover:-translate-y-1 group-hover:shadow-[0_10px_20px_rgba(230,29,38,0.15)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={c.image || "https://placehold.co/200"}
                  alt={c.name}
                  className="w-full h-full object-cover rounded-full"
                  loading="lazy"
                />
              </div>
              <span className="text-sm sm:text-[15px] font-semibold text-center text-[var(--text-primary)]">
                {c.name}
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
