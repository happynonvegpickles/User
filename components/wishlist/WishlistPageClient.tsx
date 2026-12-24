"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { doc, getDoc } from "firebase/firestore";
import { getClientDb } from "@/lib/firebase/client";
import { useAuth } from "@/lib/hooks/useAuth";
import { useAuthModal } from "@/components/auth/AuthModalContext";
import { useWishlist } from "@/lib/hooks/useWishlist";
import { useCart } from "@/lib/hooks/useCart";
import type { ProductDoc } from "@/lib/types/product";

function formatPrice(min?: number, max?: number) {
  if (min == null && max == null) return "—";
  if (min != null && max != null && min !== max)
    return `₹${min.toLocaleString("en-IN")} – ₹${max.toLocaleString("en-IN")}`;
  return `₹${(min ?? max ?? 0).toLocaleString("en-IN")}`;
}

export function WishlistPageClient() {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const { openAuthModal } = useAuthModal();
  const { wishlist, loading, removeFromWishlist, count } = useWishlist();
  const { addItem } = useCart();
  const [products, setProducts] = useState<ProductDoc[]>([]);
  const [fetching, setFetching] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!wishlist.length) {
      setProducts([]);
      return;
    }
    let cancelled = false;
    setFetching(true);
    (async () => {
      try {
        const db = getClientDb();
        const docs = await Promise.all(
          wishlist.map(async (id) => {
            const snap = await getDoc(doc(db, "products", id));
            if (!snap.exists()) return null;
            return { id: snap.id, ...snap.data() } as ProductDoc;
          })
        );
        if (!cancelled) {
          setProducts(docs.filter(Boolean) as ProductDoc[]);
        }
      } finally {
        if (!cancelled) setFetching(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [wishlist]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  if (authLoading || (isAuthenticated && loading)) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16 animate-pulse space-y-4">
        <div className="h-8 w-40 bg-[var(--surface-light)] rounded" />
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-64 bg-[var(--surface-light)] rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center px-4 py-16 text-center">
        <div className="text-4xl mb-3">♡</div>
        <h1 className="text-2xl font-bold mb-2">Wishlist</h1>
        <p className="text-sm text-[var(--text-light)] max-w-sm mb-6">
          Sign in to save your favourite pickles.
        </p>
        <button
          type="button"
          onClick={() => openAuthModal("login")}
          className="px-6 py-3 rounded-xl brand-gradient text-white font-semibold text-sm"
        >
          Login / Sign Up
        </button>
      </div>
    );
  }

  return (
    <div className="bg-[#f7f7f7] min-h-[60vh] pb-16">
      <div className="bg-white border-b border-[var(--border-subtle)]">
        <div className="max-w-5xl mx-auto px-4 py-6">
          <nav className="text-sm text-[var(--text-light)] mb-1">
            <Link href="/" className="hover:text-[var(--brand-primary)]">
              Home
            </Link>
            <span className="mx-1.5">/</span>
            <span className="text-[var(--text-primary)] font-medium">
              Wishlist
            </span>
          </nav>
          <h1 className="text-2xl font-bold text-[#111]">
            Wishlist{" "}
            <span className="text-base font-medium text-[var(--text-light)]">
              ({count})
            </span>
          </h1>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 pt-8">
        {fetching && (
          <p className="text-sm text-[var(--text-light)] mb-4">Loading…</p>
        )}

        {!products.length && !fetching ? (
          <div className="bg-white rounded-2xl border border-[var(--border-subtle)] p-10 text-center shadow-light">
            <p className="text-[var(--text-light)] mb-4">
              Your wishlist is empty.
            </p>
            <Link
              href="/shop"
              className="inline-flex px-5 py-2.5 rounded-xl brand-gradient text-white text-sm font-semibold"
            >
              Browse products
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {products.map((p) => {
              const price =
                p.variants?.[0]?.price ??
                p.minPrice ??
                (typeof p.price === "number" ? p.price : 0);
              return (
                <div
                  key={p.id}
                  className="bg-white rounded-2xl border border-[var(--border-subtle)] overflow-hidden shadow-light flex flex-col"
                >
                  <Link href={`/product/${p.id}`} className="block relative aspect-[4/5] bg-[var(--surface-light)]">
                    <Image
                      src={p.image || "https://placehold.co/400x500?text=Pickle"}
                      alt={p.name}
                      fill
                      sizes="(max-width: 640px) 50vw, 25vw"
                      className="object-cover"
                    />
                  </Link>
                  <div className="p-3 flex flex-col flex-1 gap-1">
                    <Link
                      href={`/product/${p.id}`}
                      className="text-sm font-semibold line-clamp-2 hover:text-[var(--brand-primary)]"
                    >
                      {p.name}
                    </Link>
                    <p className="text-base font-bold text-[var(--brand-primary)]">
                      {formatPrice(p.minPrice, p.maxPrice)}
                    </p>
                    <div className="mt-auto pt-2 flex gap-2">
                      <button
                        type="button"
                        className="flex-1 py-2 rounded-xl bg-[#111] text-white text-xs font-semibold hover:bg-[var(--brand-primary)]"
                        onClick={() => {
                          addItem({
                            productId: p.id,
                            weight: p.variants?.[0]?.weight,
                            name: p.name,
                            price: Number(price) || 0,
                            image: p.image || "",
                          });
                          setToast("Added to cart");
                        }}
                      >
                        Add to cart
                      </button>
                      <button
                        type="button"
                        className="px-3 py-2 rounded-xl border border-[var(--border-subtle)] text-xs hover:bg-red-50 hover:border-red-200"
                        aria-label="Remove from wishlist"
                        onClick={() => removeFromWishlist(p.id)}
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[2000] px-4 py-2.5 rounded-full bg-[#111] text-white text-sm shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
