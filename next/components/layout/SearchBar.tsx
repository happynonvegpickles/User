"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { Icon } from "@/components/ui/Icon";
import { useProducts } from "@/lib/hooks/useProducts";
import type { Product } from "@/lib/types/product";

function formatPrice(n: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n);
}

interface SearchBarProps {
  className?: string;
  placeholder?: string;
}

export function SearchBar({
  className = "",
  placeholder = "Search pickles...",
}: SearchBarProps) {
  const { search } = useProducts();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Product[]>([]);
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const doSearch = useCallback(
    (q: string) => {
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        const r = search(q, 6);
        setResults(r);
        setOpen(q.length >= 2);
      }, 180);
    },
    [search]
  );

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div ref={wrapRef} className={`relative ${className}`}>
      <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none z-10">
        <Icon name="search" size={18} variant="muted" />
      </div>
      <input
        type="search"
        value={query}
        onChange={(e) => {
          const v = e.target.value;
          setQuery(v);
          doSearch(v);
        }}
        onFocus={() => {
          if (query.length >= 2) setOpen(true);
        }}
        placeholder={placeholder}
        className="w-full py-3 pl-11 pr-4 border border-[var(--border-subtle)] rounded-[10px] bg-[var(--surface-light)] text-sm outline-none focus:bg-white focus:border-[var(--brand-primary)] focus:ring-[3px] focus:ring-[rgba(230,29,38,0.1)] transition-all"
        autoComplete="off"
      />

      {open && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-[var(--border-subtle)] border-t-0 rounded-b-xl shadow-[var(--shadow-premium)] max-h-[400px] overflow-y-auto z-[1100]">
          {results.length === 0 ? (
            <p className="p-4 text-center text-sm text-[var(--text-light)] italic">
              No products found
            </p>
          ) : (
            results.map((p) => (
              <Link
                key={p.productId}
                href={`/product/${p.productId}`}
                onClick={() => {
                  setOpen(false);
                  setQuery("");
                }}
                className="flex items-center gap-3.5 px-4 py-3 border-b border-[var(--border-subtle)] last:border-0 hover:bg-[var(--surface-hover)] transition-colors"
              >
                <Image
                  src={
                    (Array.isArray(p.images) && p.images[0]) ||
                    "/assets/logo.png"
                  }
                  alt={p.name}
                  width={48}
                  height={48}
                  className="w-12 h-12 rounded-lg object-cover border border-[var(--border-subtle)]"
                  unoptimized
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold truncate text-black">
                    {p.name}
                  </p>
                  <p className="text-[13px] font-bold text-[var(--brand-primary)]">
                    {formatPrice(p.price)}
                  </p>
                </div>
              </Link>
            ))
          )}
        </div>
      )}
    </div>
  );
}
