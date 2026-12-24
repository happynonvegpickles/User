"use client";

import { useMemo, useState, useEffect, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { doc, getDoc, collection, getDocs } from "firebase/firestore";
import { getClientDb } from "@/lib/firebase/client";
import { useProduct } from "@/lib/hooks/useProduct";
import { useCart } from "@/lib/hooks/useCart";
import { useWishlist } from "@/lib/hooks/useWishlist";
import { useAuth } from "@/lib/hooks/useAuth";
import { useAuthModal } from "@/components/auth/AuthModalContext";
import { getBadge } from "@/lib/constants/badges";
import { cn } from "@/lib/utils/cn";
import {
  addRecentlyViewed,
  getRecentlyViewed,
  clearRecentlyViewed,
  type RVItem,
} from "@/lib/utils/recentlyViewed";
import type { CategoryProduct } from "@/lib/types/landing";
import type { ComboDoc } from "@/lib/types/landing";

interface ProductDetailClientProps {
  productId: string;
}

const PLACEHOLDER = "https://placehold.co/600x750?text=Pickle";

export function ProductDetailClient({ productId }: ProductDetailClientProps) {
  const { product, categoryName, loading, error, notFound } =
    useProduct(productId);
  const { addItem } = useCart();
  const { isAuthenticated } = useAuth();
  const { openAuthModal } = useAuthModal();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const [activeIdx, setActiveIdx] = useState(0);
  const [variantIdx, setVariantIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [toast, setToast] = useState<string | null>(null);
  const [descExpanded, setDescExpanded] = useState(false);
  const [shippingOpen, setShippingOpen] = useState(false);
  const [wlBusy, setWlBusy] = useState(false);
  const [related, setRelated] = useState<CategoryProduct[]>([]);
  const [combo, setCombo] = useState<ComboDoc | null>(null);
  const [rv, setRv] = useState<RVItem[]>([]);
  const [showSticky, setShowSticky] = useState(false);

  const images = useMemo(() => {
    if (!product) return [];
    const list = [product.image || ""].filter(Boolean);
    if (product.additionalImages?.length) {
      product.additionalImages.forEach((img) => {
        if (img?.trim()) list.push(img.trim());
      });
    }
    return list.length ? list : [PLACEHOLDER];
  }, [product]);

  const variants = product?.variants?.length
    ? product.variants
    : [
        {
          weight: "Default",
          price: product?.minPrice ?? 0,
          mrp: product?.maxPrice,
        },
      ];

  const activeVariant = variants[variantIdx] ?? variants[0];
  const price = Number(activeVariant?.price ?? 0);
  const mrp = Number(activeVariant?.mrp ?? 0);
  const hasDisc = mrp > price && price > 0;
  const discPct = hasDisc ? Math.round(((mrp - price) / mrp) * 100) : 0;

  useEffect(() => {
    setActiveIdx(0);
    setVariantIdx(0);
    setQty(1);
    setDescExpanded(false);
  }, [productId]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2500);
    return () => clearTimeout(t);
  }, [toast]);

  // Track recently viewed + load related + combo
  useEffect(() => {
    if (!product) return;
    const minP =
      product.minPrice ??
      Math.min(
        ...(product.variants || []).map((v) => Number(v.price ?? 0)).filter(Boolean),
        0
      );
    const maxP =
      product.maxPrice ??
      Math.max(
        ...(product.variants || []).map((v) => Number(v.price ?? 0)).filter(Boolean),
        0
      );
    addRecentlyViewed({
      id: product.id,
      name: product.name,
      image: product.image,
      minPrice: minP,
      maxPrice: maxP,
    });
    setRv(getRecentlyViewed().filter((x) => x.id !== product.id));

    let cancelled = false;
    (async () => {
      try {
        const db = getClientDb();
        const tasks: Promise<void>[] = [];

        if (product.categoryId) {
          tasks.push(
            getDoc(doc(db, "categories", product.categoryId)).then((snap) => {
              if (cancelled || !snap.exists()) return;
              const prods = snap.data().products
                ? (Object.values(snap.data().products) as CategoryProduct[])
                : [];
              const relatedList = prods
                .filter(
                  (p) => p.id !== product.id && p.isavailable !== false
                )
                .sort(
                  (a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999)
                )
                .slice(0, 4);
              setRelated(relatedList);
            })
          );
        }

        tasks.push(
          getDocs(collection(db, "combos")).then((snap) => {
            if (cancelled) return;
            const active = snap.docs
              .map((d) => ({ id: d.id, ...d.data() }) as ComboDoc)
              .find((c) => c.isActive === true);
            setCombo(active ?? null);
          })
        );

        await Promise.all(tasks);
      } catch (err) {
        console.error("[ProductDetail extras]", err);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [product]);

  // Mobile sticky bar visibility
  useEffect(() => {
    const onScroll = () => {
      if (window.innerWidth >= 768) {
        setShowSticky(false);
        return;
      }
      setShowSticky(window.scrollY > 420);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const showToast = useCallback((msg: string) => setToast(msg), []);

  const handleAddToCart = useCallback(
    (redirect = false) => {
      if (!product || !activeVariant) return;
      addItem({
        productId: product.id,
        name: product.name,
        image: product.image || images[0],
        price,
        weight: activeVariant.weight || "default",
        quantity: qty,
      });
      showToast(`🛒 ${activeVariant.weight || "Item"} added to cart!`);
      if (redirect) {
        window.location.href = "/checkout";
      }
    },
    [product, activeVariant, addItem, images, price, qty, showToast]
  );

  const handleWishlist = async () => {
    if (!product) return;
    if (!isAuthenticated) {
      openAuthModal("login");
      return;
    }
    setWlBusy(true);
    try {
      const wasIn = isInWishlist(product.id);
      await toggleWishlist(product.id, {
        name: product.name,
        image: product.image,
      });
      showToast(wasIn ? "Removed from wishlist" : "Added to wishlist");
    } finally {
      setWlBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-[1200px] mx-auto px-4 py-10">
        <div className="grid md:grid-cols-2 gap-8 animate-pulse">
          <div className="aspect-[4/5] bg-[var(--surface-light)] rounded-2xl" />
          <div className="space-y-4">
            <div className="h-4 w-24 bg-[var(--surface-light)] rounded" />
            <div className="h-8 w-3/4 bg-[var(--surface-light)] rounded" />
            <div className="h-6 w-32 bg-[var(--surface-light)] rounded" />
            <div className="h-20 w-full bg-[var(--surface-light)] rounded" />
          </div>
        </div>
      </div>
    );
  }

  if (notFound || error) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center p-8 text-center">
        <h2 className="text-xl font-bold mb-2">
          {notFound ? "Product Unavailable" : "Something went wrong"}
        </h2>
        <p className="text-sm text-[var(--text-light)] mb-6 max-w-md">
          {error || "We could not find this product."}
        </p>
        <Link
          href="/shop"
          className="px-5 py-2.5 rounded-xl bg-[var(--brand-primary)] text-white text-sm font-medium"
        >
          Back to Shop
        </Link>
      </div>
    );
  }

  if (!product) return null;

  const inWl = isInWishlist(product.id);
  const title = product.longName || product.name;
  const desc = product.description || "Authentic homemade style pickle.";

  return (
    <div className="bg-[#fafafa] min-h-[60vh] pb-28 md:pb-12">
      <div className="max-w-[1200px] mx-auto px-4 py-6 md:py-10">
        {/* Breadcrumb */}
        <nav className="text-sm text-[var(--text-light)] mb-5 flex flex-wrap items-center gap-1.5">
          <Link href="/" className="hover:text-[var(--brand-primary)]">
            Home
          </Link>
          <span>/</span>
          <Link href="/shop" className="hover:text-[var(--brand-primary)]">
            Shop
          </Link>
          {categoryName && (
            <>
              <span>/</span>
              <Link
                href={`/shop?category=${encodeURIComponent(product.categoryId || categoryName)}`}
                className="hover:text-[var(--brand-primary)]"
              >
                {categoryName}
              </Link>
            </>
          )}
          <span>/</span>
          <span className="text-[var(--text-primary)] font-medium line-clamp-1">
            {product.name}
          </span>
        </nav>

        <div className="grid md:grid-cols-2 gap-6 lg:gap-12 items-start">
          {/* Gallery */}
          <div className="flex gap-3 md:sticky md:top-24">
            {images.length > 1 && (
              <div className="hidden sm:flex flex-col gap-2 max-h-[480px] overflow-y-auto shrink-0 w-16">
                {images.map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setActiveIdx(i)}
                    className={cn(
                      "w-16 h-16 rounded-xl overflow-hidden border-2 transition-colors relative",
                      i === activeIdx
                        ? "border-[var(--brand-primary)]"
                        : "border-transparent opacity-70 hover:opacity-100"
                    )}
                  >
                    <Image
                      src={img}
                      alt={`${title} thumbnail ${i + 1}`}
                      width={64}
                      height={64}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
            <div className="flex-1 relative aspect-[4/5] rounded-2xl overflow-hidden bg-white border border-[var(--border-subtle)]">
              <Image
                src={images[activeIdx] || PLACEHOLDER}
                alt={title}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover"
                priority
              />
              {product.badges && product.badges.length > 0 && (
                <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5">
                  {product.badges.slice(0, 3).map((key) => {
                    const b = getBadge(key);
                    if (!b) return null;
                    return (
                      <span
                        key={key}
                        className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded-full bg-white/95 shadow border border-black/5"
                      >
                        {b.icon} {b.label}
                      </span>
                    );
                  })}
                </div>
              )}
              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous image"
                    onClick={() =>
                      setActiveIdx(
                        (i) => (i - 1 + images.length) % images.length
                      )
                    }
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 shadow flex items-center justify-center text-lg"
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    aria-label="Next image"
                    onClick={() =>
                      setActiveIdx((i) => (i + 1) % images.length)
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 shadow flex items-center justify-center text-lg"
                  >
                    ›
                  </button>
                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 sm:hidden">
                    {images.map((_, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setActiveIdx(i)}
                        className={cn(
                          "w-2 h-2 rounded-full",
                          i === activeIdx ? "bg-white" : "bg-white/50"
                        )}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Info */}
          <div className="bg-white rounded-2xl border border-[var(--border-subtle)] p-5 sm:p-7 shadow-light">
            {categoryName && (
              <div className="text-xs font-semibold uppercase tracking-wide text-[var(--text-light)] mb-2">
                {categoryName}
              </div>
            )}
            <h1 className="text-2xl sm:text-[28px] font-bold text-[#111] leading-snug tracking-tight mb-3">
              {title}
            </h1>

            <div className="flex items-center gap-2 text-sm text-amber-500 mb-3">
              <span>★★★★★</span>
              <span className="text-[var(--text-light)]">Authentic Taste</span>
            </div>

            {product.badges && product.badges.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-4">
                {product.badges.map((key) => {
                  const b = getBadge(key);
                  if (!b) return null;
                  return (
                    <span
                      key={key}
                      className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-[var(--surface-light)] border border-[var(--border-subtle)]"
                    >
                      {b.icon} {b.label}
                    </span>
                  );
                })}
              </div>
            )}

            <div className="flex items-baseline gap-2.5 mb-1">
              <span className="text-3xl font-bold text-[var(--brand-primary)]">
                ₹{price.toLocaleString("en-IN")}
              </span>
              {hasDisc && (
                <>
                  <span className="text-lg text-[var(--text-light)] line-through">
                    ₹{mrp.toLocaleString("en-IN")}
                  </span>
                  <span className="text-sm font-semibold text-[var(--success-color)] bg-green-50 px-2 py-0.5 rounded-full">
                    {discPct}% off
                  </span>
                </>
              )}
            </div>
            <p className="text-xs text-[var(--text-light)] mb-5">
              Incl. of all taxes
            </p>

            {/* Variants */}
            {variants.length > 0 && (
              <div className="mb-5">
                <div className="text-sm font-semibold text-[#111] mb-2">
                  Select Size
                </div>
                <div className="flex flex-wrap gap-2">
                  {variants.map((v, i) => {
                    const vp = Number(v.price ?? 0);
                    const vm = Number(v.mrp ?? 0);
                    const hd = vm > vp;
                    const dp = hd ? Math.round(((vm - vp) / vm) * 100) : 0;
                    return (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setVariantIdx(i)}
                        className={cn(
                          "min-w-[70px] max-w-[160px] flex-1 px-3 py-2 rounded-[10px] border text-left transition-all",
                          i === variantIdx
                            ? "border-2 border-[var(--brand-primary)] bg-[#fffbfb]"
                            : "border border-[#e6e6e6] bg-white hover:border-[var(--brand-primary)]"
                        )}
                      >
                        <div className="font-semibold text-sm text-[#111]">
                          {v.weight}
                        </div>
                        <div className="text-xs text-[#555] mt-0.5">
                          ₹{vp}
                          {hd && (
                            <>
                              {" "}
                              <span className="line-through text-[#999]">
                                ₹{vm}
                              </span>{" "}
                              <span className="text-[var(--brand-primary)] font-semibold">
                                {dp}%
                              </span>
                            </>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Qty */}
            <div className="flex items-center gap-3 mb-5">
              <span className="text-sm font-semibold text-[#111]">Quantity</span>
              <div className="flex items-center border border-[#e0e0e0] rounded-full overflow-hidden">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="w-10 h-10 flex items-center justify-center text-lg font-semibold hover:bg-[#f5f5f5]"
                >
                  −
                </button>
                <span className="w-11 text-center font-bold">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(99, q + 1))}
                  className="w-10 h-10 flex items-center justify-center text-lg font-semibold hover:bg-[#f5f5f5]"
                >
                  +
                </button>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-2.5 mb-5">
              <button
                type="button"
                onClick={() => handleAddToCart(false)}
                className="flex-1 py-3.5 px-4 rounded-xl bg-[#1a1a1a] text-white font-semibold text-sm hover:bg-[#333] transition-colors"
              >
                🛒 Add to Cart
              </button>
              <button
                type="button"
                onClick={() => handleAddToCart(true)}
                className="flex-1 py-3.5 px-4 rounded-xl bg-[var(--brand-primary)] text-white font-semibold text-sm hover:bg-[var(--brand-secondary)] transition-colors"
              >
                Buy Now
              </button>
              <button
                type="button"
                onClick={handleWishlist}
                disabled={wlBusy}
                className={cn(
                  "sm:w-auto px-4 py-3.5 rounded-xl border font-semibold text-sm transition-colors flex items-center justify-center gap-2",
                  inWl
                    ? "bg-[#fff0f0] border-[var(--brand-primary)] text-[var(--brand-primary)]"
                    : "bg-[#f5f5f5] border-[#ddd] text-[#1a1a1a] hover:bg-[#fff0f0] hover:border-[var(--brand-primary)] hover:text-[var(--brand-primary)]"
                )}
              >
                {inWl ? "♥ Wishlisted" : "♡ Wishlist"}
              </button>
            </div>

            {/* Features */}
            <div className="grid grid-cols-2 gap-2.5 mb-5 text-xs sm:text-sm text-[var(--text-secondary)]">
              {[
                ["💎", "Premium Quality"],
                ["✓", "No Preservatives"],
                ["🚚", "Fast Delivery"],
                ["🛡", "Secure Packaging"],
              ].map(([icon, label]) => (
                <div key={label} className="flex items-center gap-2">
                  <span>{icon}</span>
                  <span>{label}</span>
                </div>
              ))}
            </div>

            <hr className="border-[#eee] mb-4" />

            {/* Shipping accordion */}
            <button
              type="button"
              onClick={() => setShippingOpen((o) => !o)}
              className="w-full flex items-center justify-between py-2 text-sm font-semibold text-[#111]"
            >
              Shipping &amp; Returns
              <span
                className={cn(
                  "text-xs transition-transform",
                  shippingOpen && "rotate-180"
                )}
              >
                ▼
              </span>
            </button>
            {shippingOpen && (
              <div className="text-sm text-[var(--text-secondary)] space-y-2 pb-3">
                <p>
                  <strong>Shipping:</strong> Free standard shipping on orders
                  over ₹999. Orders processed within 24–48 hours.
                </p>
                <p>
                  <strong>Returns:</strong> Returns accepted within 7 days of
                  delivery for original, unopened items.
                </p>
              </div>
            )}

            <hr className="border-[#eee] my-4" />

            {/* Description */}
            <div>
              <div className="text-sm font-semibold text-[#111] mb-2">
                Description
              </div>
              <p
                className={cn(
                  "text-sm text-[var(--text-secondary)] leading-relaxed whitespace-pre-line",
                  !descExpanded && "line-clamp-3"
                )}
              >
                {desc}
              </p>
              <button
                type="button"
                onClick={() => setDescExpanded((v) => !v)}
                className="text-sm font-semibold text-[var(--brand-primary)] underline underline-offset-2 mt-1"
              >
                {descExpanded ? "View less" : "View more"}
              </button>
            </div>
          </div>
        </div>

        {/* You may also like */}
        {related.length > 0 && (
          <section className="mt-14">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-bold text-[#111]">
                You May Also Like
              </h2>
              {product.categoryId && (
                <Link
                  href={`/shop?category=${encodeURIComponent(product.categoryId)}`}
                  className="text-sm font-semibold text-[var(--brand-primary)] hover:underline"
                >
                  View all →
                </Link>
              )}
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-5">
              {related.map((p) => (
                <Link
                  key={p.id}
                  href={`/product/${p.id}`}
                  className="bg-white rounded-2xl border border-[var(--border-subtle)] overflow-hidden shadow-light hover:shadow-premium transition-all"
                >
                  <div className="relative aspect-[4/5] bg-[var(--surface-light)]">
                    <Image
                      src={p.image || PLACEHOLDER}
                      alt={p.name}
                      fill
                      sizes="25vw"
                      className="object-cover"
                    />
                  </div>
                  <div className="p-3">
                    <div className="text-xs text-amber-500 mb-1">
                      ★ {categoryName || "Pickle"}
                    </div>
                    <h3 className="text-sm font-semibold line-clamp-2 mb-1">
                      {p.name}
                    </h3>
                    <div className="text-base font-bold text-[var(--brand-primary)]">
                      {p.minPrice === p.maxPrice
                        ? `₹${p.minPrice}`
                        : `₹${p.minPrice} – ₹${p.maxPrice}`}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Combo teaser */}
        {combo && combo.items && combo.items.length > 0 && (
          <section className="mt-14 bg-white rounded-2xl border border-[var(--border-subtle)] p-5 sm:p-7">
            <h2 className="text-xl font-bold text-[#111] mb-2">
              {combo.name || "Build Your Combo"}
            </h2>
            <p className="text-sm text-[var(--text-light)] mb-4">
              Mix &amp; match pickles — explore the full combo on the home page.
            </p>
            <div className="flex gap-3 overflow-x-auto pb-2">
              {combo.items.slice(0, 6).map((item) => (
                <div
                  key={item.id}
                  className="shrink-0 w-24 text-center"
                >
                  <div className="relative w-20 h-20 mx-auto rounded-full overflow-hidden border-2 border-white shadow">
                    <Image
                      src={item.image || PLACEHOLDER}
                      alt={item.name}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </div>
                  <div className="text-xs font-medium mt-1.5 line-clamp-2">
                    {item.name}
                  </div>
                </div>
              ))}
            </div>
            <Link
              href="/"
              className="inline-flex mt-4 px-5 py-2.5 rounded-xl bg-[var(--brand-primary)] text-white text-sm font-semibold"
            >
              Build Combo on Home →
            </Link>
          </section>
        )}

        {/* Recently viewed */}
        {rv.length > 0 && (
          <section className="mt-14">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-bold text-[#111]">Recently Viewed</h2>
              <button
                type="button"
                onClick={() => {
                  clearRecentlyViewed();
                  setRv([]);
                }}
                className="text-sm text-[var(--text-light)] hover:text-[var(--brand-primary)]"
              >
                Clear
              </button>
            </div>
            <div className="flex gap-3 overflow-x-auto pb-2">
              {rv.map((item) => (
                <Link
                  key={item.id}
                  href={`/product/${item.id}`}
                  className="shrink-0 w-[140px] bg-white rounded-xl border border-[var(--border-subtle)] overflow-hidden"
                >
                  <div className="relative aspect-[4/5]">
                    <Image
                      src={item.image || PLACEHOLDER}
                      alt={item.name}
                      fill
                      sizes="140px"
                      className="object-cover"
                    />
                  </div>
                  <div className="p-2">
                    <div className="text-xs font-semibold line-clamp-2 mb-1">
                      {item.name}
                    </div>
                    <div className="text-sm font-bold text-[var(--brand-primary)]">
                      {item.minPrice != null
                        ? `₹${item.minPrice}`
                        : "—"}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Mobile sticky buy bar */}
      {showSticky && (
        <div className="fixed bottom-0 left-0 right-0 z-[50] md:hidden bg-white border-t border-[var(--border-subtle)] shadow-[0_-4px_20px_rgba(0,0,0,0.08)] px-4 py-3 flex items-center gap-3">
          <div className="flex-1 min-w-0">
            <div className="text-lg font-bold text-[var(--brand-primary)]">
              ₹{price.toLocaleString("en-IN")}
            </div>
            <div className="text-xs text-[var(--text-light)] truncate">
              {activeVariant?.weight || product.name}
            </div>
          </div>
          <button
            type="button"
            onClick={() => handleAddToCart(false)}
            className="px-4 py-2.5 rounded-xl bg-[#1a1a1a] text-white text-sm font-semibold"
          >
            Cart
          </button>
          <button
            type="button"
            onClick={() => handleAddToCart(true)}
            className="px-4 py-2.5 rounded-xl bg-[var(--brand-primary)] text-white text-sm font-semibold"
          >
            Buy Now
          </button>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-20 md:bottom-8 left-1/2 -translate-x-1/2 z-[9000] bg-[#2d0a0a] text-white px-7 py-3.5 rounded-2xl text-sm font-semibold shadow-xl pointer-events-none">
          {toast}
        </div>
      )}
    </div>
  );
}
