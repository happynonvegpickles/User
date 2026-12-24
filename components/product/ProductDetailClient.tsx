"use client";

import { useMemo, useState, useEffect, useCallback, useRef } from "react";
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
import type { CategoryProduct, ComboDoc } from "@/lib/types/landing";

interface ProductDetailClientProps {
  productId: string;
}

const PLACEHOLDER = "https://placehold.co/600x750?text=Pickle";
const UPI_ICON =
  "https://fastrr-boost-ui.pickrr.com/assets/images/boost_button/upi_options.svg";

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
  const [showStickyBar, setShowStickyBar] = useState(false);
  const [showDock, setShowDock] = useState(false);
  const [dockOpen, setDockOpen] = useState(false);
  const [comboSelected, setComboSelected] = useState<Set<string>>(new Set());

  const actionsRef = useRef<HTMLDivElement>(null);
  const buyNowRef = useRef<HTMLButtonElement>(null);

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
    setComboSelected(new Set());
  }, [productId]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2500);
    return () => clearTimeout(t);
  }, [toast]);

  // Track RV + load related + combo
  useEffect(() => {
    if (!product) return;
    const prices = (product.variants || [])
      .map((v) => Number(v.price ?? 0))
      .filter(Boolean);
    const minP =
      product.minPrice ?? (prices.length ? Math.min(...prices) : 0);
    const maxP =
      product.maxPrice ?? (prices.length ? Math.max(...prices) : 0);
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
              setRelated(
                prods
                  .filter(
                    (p) => p.id !== product.id && p.isavailable !== false
                  )
                  .sort(
                    (a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999)
                  )
                  .slice(0, 4)
              );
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

  // Sticky bar (mobile) + dock (desktop) visibility — mirror original
  useEffect(() => {
    const onScroll = () => {
      const w = window.innerWidth;
      if (w < 768) {
        // mobile sticky when actions leave viewport
        if (actionsRef.current) {
          const rect = actionsRef.current.getBoundingClientRect();
          setShowStickyBar(!(rect.top < window.innerHeight && rect.bottom > 0));
        } else {
          setShowStickyBar(window.scrollY > 400);
        }
        setShowDock(false);
      } else {
        setShowStickyBar(false);
        // desktop dock when buy-now scrolls out of view
        if (buyNowRef.current) {
          const rect = buyNowRef.current.getBoundingClientRect();
          setShowDock(rect.bottom < 0);
        }
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    onScroll();
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [product]);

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
      if (redirect) window.location.href = "/checkout";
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
      showToast(wasIn ? "Removed from wishlist" : "Added to wishlist!");
    } finally {
      setWlBusy(false);
    }
  };

  const toggleComboItem = (id: string) => {
    setComboSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else if (next.size < 4) next.add(id);
      else {
        showToast("You can only select 4 pickles!");
        return prev;
      }
      return next;
    });
  };

  if (loading) {
    return (
      <div className="max-w-[1200px] mx-auto px-4 py-10">
        <div className="flex flex-col md:flex-row gap-8 animate-pulse">
          <div className="flex-1 aspect-[4/5] bg-[#f5f5f5] rounded-2xl" />
          <div className="flex-1 space-y-4">
            <div className="h-8 w-3/4 bg-[#f5f5f5] rounded" />
            <div className="h-6 w-32 bg-[#f5f5f5] rounded" />
            <div className="h-20 w-full bg-[#f5f5f5] rounded" />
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
        <p className="text-sm text-[#666] mb-6">
          {error || "We could not find this product."}
        </p>
        <Link
          href="/shop"
          className="px-5 py-2.5 rounded-xl bg-[#E61D26] text-white text-sm font-semibold"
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
  const comboCount = comboSelected.size;
  const comboMax = 4;

  return (
    <div className="bg-white min-h-[60vh] pb-24 md:pb-12">
      <div className="max-w-[1200px] mx-auto px-4 py-6 md:py-8">
        {/* Product layout — gallery + details side by side like HTML */}
        <div className="flex flex-col md:flex-row gap-5 md:gap-8 lg:gap-12 items-start">
          {/* ========== GALLERY ========== */}
          <div className="w-full md:flex-1 md:min-w-0 md:sticky md:top-24 flex gap-3">
            {/* Vertical thumbs (desktop) */}
            {images.length > 1 && (
              <div className="hidden sm:flex flex-col items-center gap-1 w-[76px] shrink-0 max-h-[520px]">
                <button
                  type="button"
                  onClick={() =>
                    setActiveIdx(
                      (i) => (i - 1 + images.length) % images.length
                    )
                  }
                  className="w-8 h-8 rounded-lg border border-[#e5e5e5] flex items-center justify-center text-xs hover:bg-[#f5f5f5]"
                >
                  ▲
                </button>
                <div className="flex flex-col gap-2 overflow-y-auto max-h-[440px] py-1">
                  {images.map((img, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setActiveIdx(i)}
                      className={cn(
                        "w-[64px] h-[64px] rounded-xl overflow-hidden border-2 relative shrink-0",
                        i === activeIdx
                          ? "border-[#E61D26]"
                          : "border-transparent opacity-70 hover:opacity-100"
                      )}
                    >
                      <Image
                        src={img}
                        alt={`View ${i + 1}`}
                        width={64}
                        height={64}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setActiveIdx((i) => (i + 1) % images.length)
                  }
                  className="w-8 h-8 rounded-lg border border-[#e5e5e5] flex items-center justify-center text-xs hover:bg-[#f5f5f5]"
                >
                  ▼
                </button>
              </div>
            )}

            {/* Main image */}
            <div className="flex-1 relative aspect-[4/5] rounded-2xl overflow-hidden bg-[#f8f2ec] border border-[#eee]">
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
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 sm:hidden">
                  {images.map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setActiveIdx(i)}
                      className={cn(
                        "w-2 h-2 rounded-full transition-colors",
                        i === activeIdx ? "bg-white" : "bg-white/50"
                      )}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* ========== DETAILS ========== */}
          <div className="w-full md:flex-1 md:min-w-0 flex flex-col gap-3">
            <h1 className="text-[26px] sm:text-[28px] font-bold tracking-[-0.3px] text-[#111] leading-[1.3]">
              {title}
            </h1>

            <div className="flex items-center gap-2 text-sm">
              <span className="text-[#E61D26] text-base tracking-wide">
                ★★★★☆
              </span>
              <span className="text-[#4a4a4a] border-b border-[#ddd] pb-px">
                Authentic Taste
              </span>
            </div>

            {/* Price row — black current price like HTML */}
            <div className="flex items-baseline gap-2.5 flex-wrap mt-1">
              <span className="text-[32px] font-bold text-[#111]">
                ₹{price.toLocaleString("en-IN")}
                <span className="text-lg">.00</span>
              </span>
              {hasDisc && (
                <>
                  <span className="text-xl text-[#9a9a9a] line-through">
                    ₹{mrp.toLocaleString("en-IN")}.00
                  </span>
                  <span className="bg-[#ffe6e6] text-[#E61D26] font-semibold text-[15px] px-3.5 py-0.5 rounded-full border border-[#f5c2c2]">
                    Save {discPct}%
                  </span>
                </>
              )}
            </div>
            <p className="text-xs text-[#888] -mt-1">
              MRP Inclusive of All Taxes.
            </p>

            {/* Variants */}
            {variants.length > 0 && (
              <div className="mt-2">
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
                          "min-w-[70px] max-w-[160px] flex-1 px-3 py-2 rounded-[10px] text-left transition-all",
                          i === variantIdx
                            ? "border-2 border-[#E61D26] bg-[#fffbfb]"
                            : "border border-[#e6e6e6] bg-white hover:border-[#E61D26]"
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
                              <span className="text-[#E61D26] font-semibold">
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
            <div className="flex items-center gap-3 mt-1">
              <span className="text-sm font-semibold text-[#111]">Quantity</span>
              <div className="flex items-center border border-[#e0e0e0] rounded-full overflow-hidden">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="w-10 h-10 flex items-center justify-center text-base font-semibold hover:bg-[#f5f5f5]"
                >
                  −
                </button>
                <span className="w-11 text-center font-bold text-sm">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(99, q + 1))}
                  className="w-10 h-10 flex items-center justify-center text-base font-semibold hover:bg-[#f5f5f5]"
                >
                  +
                </button>
              </div>
            </div>

            {/* Actions — match HTML: Cart + Wishlist row, then full-width Buy Now */}
            <div ref={actionsRef} className="flex flex-col gap-2.5 mt-2">
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => handleAddToCart(false)}
                  className="flex-1 py-3.5 px-4 rounded-[12px] bg-[#1a1a1a] text-white font-semibold text-[15px] hover:bg-[#333] hover:-translate-y-px transition-all flex items-center justify-center gap-2"
                >
                  <span>🛒</span> Add to Cart
                </button>
                <button
                  type="button"
                  onClick={handleWishlist}
                  disabled={wlBusy}
                  className={cn(
                    "px-4 py-3.5 rounded-[12px] border font-semibold text-[15px] transition-all flex items-center justify-center gap-2 min-w-[130px]",
                    inWl
                      ? "bg-[#fff0f0] border-[#E61D26] text-[#E61D26]"
                      : "bg-[#f5f5f5] border-[#ddd] text-[#1a1a1a] hover:bg-[#fff0f0] hover:border-[#E61D26] hover:text-[#E61D26]"
                  )}
                >
                  {inWl ? "♥ Wishlisted" : "♡ Wishlist"}
                </button>
              </div>
              <button
                ref={buyNowRef}
                type="button"
                onClick={() => handleAddToCart(true)}
                className="w-full py-4 px-5 rounded-[15px] bg-[#E61D26] text-white font-semibold text-[17px] shadow-[0_4px_14px_rgba(230,29,38,0.35)] hover:bg-[#c41820] hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={UPI_ICON}
                  alt="UPI"
                  className="h-[22px] w-auto max-w-[140px] object-contain"
                />
                Buy Now
              </button>
            </div>

            {/* Features row */}
            <div className="mt-3">
              <hr className="border-[#eee] mb-3" />
              <div className="flex flex-wrap gap-x-5 gap-y-2 text-[13px] text-[#555]">
                {[
                  ["💎", "Premium Quality"],
                  ["✓", "No Preservatives"],
                  ["🚚", "Fast Delivery"],
                  ["🥣", "Traditional Recipe"],
                  ["🛡", "Secure Packaging"],
                ].map(([icon, label]) => (
                  <div key={label} className="flex items-center gap-1.5">
                    <span>{icon}</span>
                    <span>{label}</span>
                  </div>
                ))}
              </div>
              <hr className="border-[#eee] mt-3" />
            </div>

            {/* Shipping & Returns */}
            <div>
              <button
                type="button"
                onClick={() => setShippingOpen((o) => !o)}
                className="w-full flex items-center justify-between py-2.5 text-sm font-semibold text-[#111]"
              >
                <span>Shipping &amp; Returns</span>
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
                <div className="text-sm text-[#555] space-y-2 pb-2">
                  <p>
                    <strong>Shipping:</strong> Free standard shipping on all
                    orders over ₹999. Orders processed within 24–48 hours.
                  </p>
                  <p>
                    <strong>Returns:</strong> Returns accepted within 7 days of
                    delivery for original, unopened items.
                  </p>
                </div>
              )}
              <hr className="border-[#eee]" />
            </div>

            {/* Description */}
            <div className="mt-1">
              <div className="text-sm font-semibold text-[#111] mb-1.5">
                Description
              </div>
              <p
                className={cn(
                  "text-sm text-[#555] leading-relaxed whitespace-pre-line",
                  !descExpanded && "line-clamp-3"
                )}
              >
                {desc}
              </p>
              <button
                type="button"
                onClick={() => setDescExpanded((v) => !v)}
                className="text-sm font-semibold text-[#E61D26] underline underline-offset-2 mt-1"
              >
                {descExpanded ? "View less" : "View more"}
              </button>
            </div>
          </div>
        </div>

        {/* ========== YOU MAY ALSO LIKE ========== */}
        {related.length > 0 && (
          <section className="mt-16">
            <div className="flex items-center gap-4 mb-6">
              <div className="flex-1 h-px bg-[#eee]" />
              <h2 className="text-xl sm:text-2xl font-bold text-[#111] whitespace-nowrap">
                You May Also Like
              </h2>
              <div className="flex-1 h-px bg-[#eee]" />
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-5">
              {related.map((p) => (
                <Link
                  key={p.id}
                  href={`/product/${p.id}`}
                  className="bg-white rounded-[20px] shadow-[0_4px_14px_rgba(0,0,0,0.06)] overflow-hidden flex flex-col hover:-translate-y-1 transition-transform"
                >
                  <div className="relative aspect-[4/5] bg-[#f8f2ec]">
                    {p.badges && p.badges.length > 0 && (
                      <div className="absolute top-2 left-2 z-10 flex flex-col gap-1">
                        {p.badges.slice(0, 2).map((key) => {
                          const b = getBadge(key);
                          if (!b) return null;
                          return (
                            <span
                              key={key}
                              className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-white/95 shadow"
                            >
                              {b.icon} {b.label}
                            </span>
                          );
                        })}
                      </div>
                    )}
                    <Image
                      src={p.image || PLACEHOLDER}
                      alt={p.name}
                      fill
                      sizes="25vw"
                      className="object-cover"
                    />
                  </div>
                  <div className="p-3 flex flex-col flex-1">
                    <div className="text-xs text-[#E61D26] mb-1">
                      ★ {categoryName || "Pickle"}
                    </div>
                    <h3 className="text-sm font-semibold text-[#111] line-clamp-2 mb-1">
                      {p.name}
                    </h3>
                    <div className="text-base font-bold text-[#111] mt-auto">
                      {p.minPrice === p.maxPrice
                        ? `₹${p.minPrice}`
                        : `₹${p.minPrice} – ₹${p.maxPrice}`}
                    </div>
                    <span className="mt-2 inline-flex items-center justify-center gap-1.5 w-full py-2 rounded-xl bg-[#1a1a1a] text-white text-xs font-semibold">
                      🛒 View Product
                    </span>
                  </div>
                </Link>
              ))}
            </div>
            {product.categoryId && (
              <div className="text-center mt-6">
                <Link
                  href={`/shop?category=${encodeURIComponent(product.categoryId)}`}
                  className="text-sm font-semibold text-[#E61D26] hover:underline"
                >
                  View more in {categoryName || "this category"} →
                </Link>
              </div>
            )}
          </section>
        )}

        {/* ========== COMBO SECTION ========== */}
        {combo && combo.items && combo.items.length > 0 && (
          <section className="mt-16 bg-[#faf7f4] rounded-3xl p-5 sm:p-8 border border-[#f0e8e0]">
            <div className="text-center mb-6">
              <h2 className="text-xl sm:text-2xl font-bold text-[#111] mb-1">
                {combo.name || "Build Your Combo"}
              </h2>
              <p className="text-sm text-[#666]">
                Select 4 pickles to unlock special pricing
              </p>
            </div>

            {/* Progress ring text */}
            <div className="flex items-center justify-center gap-3 mb-5">
              <div
                className={cn(
                  "w-12 h-12 rounded-full border-4 flex items-center justify-center font-bold text-lg",
                  comboCount === comboMax
                    ? "border-green-500 text-green-600"
                    : "border-[#E61D26] text-[#E61D26]"
                )}
              >
                {comboCount}
              </div>
              <div className="text-sm text-[#555]">
                {comboCount === 0 && (
                  <>
                    Select <strong>4</strong> pickles to unlock
                  </>
                )}
                {comboCount > 0 && comboCount < comboMax && (
                  <>
                    <span className="text-[#E61D26] font-semibold">
                      {comboCount}
                    </span>{" "}
                    of <strong>4</strong> selected — pick{" "}
                    <span className="text-[#E61D26] font-semibold">
                      {comboMax - comboCount}
                    </span>{" "}
                    more
                  </>
                )}
                {comboCount === comboMax && (
                  <>
                    ✅ <strong>Ready!</strong> All 4 pickles selected!
                  </>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
              {combo.items.map((item) => {
                const selected = comboSelected.has(item.id);
                const locked =
                  comboCount >= comboMax && !selected;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleComboItem(item.id)}
                    disabled={locked}
                    className={cn(
                      "relative bg-white rounded-2xl p-3 border-2 text-center transition-all",
                      selected
                        ? "border-[#E61D26] shadow-md"
                        : "border-transparent hover:border-[#f5c2c2]",
                      locked && "opacity-40 cursor-not-allowed"
                    )}
                  >
                    <div className="relative w-20 h-20 mx-auto rounded-full overflow-hidden border-2 border-white shadow mb-2">
                      <Image
                        src={item.image || PLACEHOLDER}
                        alt={item.name}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    </div>
                    <div className="text-xs font-semibold text-[#111] line-clamp-2">
                      {item.name}
                    </div>
                    {selected && (
                      <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-[#E61D26] text-white text-xs flex items-center justify-center">
                        ✓
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {comboCount > 0 && (
              <div className="flex flex-col sm:flex-row gap-2.5 mt-6 max-w-md mx-auto">
                <button
                  type="button"
                  disabled={comboCount !== comboMax}
                  onClick={() => {
                    if (comboCount !== comboMax) return;
                    const names = (combo.items || [])
                      .filter((i) => comboSelected.has(i.id))
                      .map((i) => i.name);
                    // Add each selected as cart line for now
                    (combo.items || []).forEach((item) => {
                      if (!comboSelected.has(item.id)) return;
                      addItem({
                        productId: item.id,
                        name: item.name,
                        image: item.image || PLACEHOLDER,
                        price: Number(combo.price ?? 0) / comboMax,
                        weight: "combo",
                        quantity: 1,
                      });
                    });
                    showToast(`${names.join(", ")} combo added to cart!`);
                  }}
                  className="flex-1 py-3 rounded-xl bg-[#1a1a1a] text-white font-semibold text-sm disabled:opacity-40"
                >
                  🛒 Add Combo to Cart
                </button>
                <button
                  type="button"
                  disabled={comboCount !== comboMax}
                  onClick={() => {
                    if (comboCount !== comboMax) return;
                    window.location.href = `/checkout?comboId=${combo.id}&items=${encodeURIComponent(Array.from(comboSelected).join(","))}`;
                  }}
                  className="flex-1 py-3 rounded-xl bg-[#E61D26] text-white font-semibold text-sm disabled:opacity-40"
                >
                  Buy Now
                </button>
              </div>
            )}
          </section>
        )}

        {/* ========== RECENTLY VIEWED ========== */}
        {rv.length > 0 && (
          <section className="mt-16">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-bold text-[#111]">Recently Viewed</h2>
              <button
                type="button"
                onClick={() => {
                  clearRecentlyViewed();
                  setRv([]);
                }}
                className="text-sm text-[#888] hover:text-[#E61D26]"
              >
                Clear
              </button>
            </div>
            <div className="flex gap-3 overflow-x-auto pb-2">
              {rv.map((item, idx) => (
                <Link
                  key={item.id}
                  href={`/product/${item.id}`}
                  className="shrink-0 w-[140px] bg-white rounded-xl border border-[#eee] overflow-hidden hover:shadow-md transition-shadow"
                >
                  <div className="relative aspect-[4/5]">
                    {idx === 0 && (
                      <span className="absolute top-1.5 left-1.5 z-10 text-[9px] font-bold bg-[#E61D26] text-white px-1.5 py-0.5 rounded">
                        Last Viewed
                      </span>
                    )}
                    <Image
                      src={item.image || PLACEHOLDER}
                      alt={item.name}
                      fill
                      sizes="140px"
                      className="object-cover"
                    />
                  </div>
                  <div className="p-2">
                    <div className="text-xs font-semibold line-clamp-2 mb-1 text-[#111]">
                      {item.name}
                    </div>
                    <div className="text-sm font-bold text-[#111]">
                      {item.minPrice != null ? `₹${item.minPrice}` : "—"}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* ========== MOBILE STICKY BUY BAR ========== */}
      {showStickyBar && (
        <div className="fixed bottom-0 left-0 right-0 z-[200] md:hidden bg-white border-t border-[#eee] shadow-[0_-4px_20px_rgba(0,0,0,0.1)] px-4 py-2.5 flex items-center gap-2.5">
          <div className="text-lg font-bold text-[#111] shrink-0">
            ₹{price.toLocaleString("en-IN")}
          </div>
          <button
            type="button"
            onClick={() => handleAddToCart(false)}
            className="flex-1 py-2.5 rounded-xl bg-[#1a1a1a] text-white text-sm font-semibold"
          >
            Cart
          </button>
          <button
            type="button"
            onClick={() => handleAddToCart(true)}
            className="flex-1 py-2.5 rounded-xl bg-[#E61D26] text-white text-sm font-semibold"
          >
            Buy Now
          </button>
        </div>
      )}

      {/* ========== DESKTOP STICKY DOCK ========== */}
      <div
        className={cn(
          "hidden md:block fixed bottom-8 left-1/2 z-[999] w-[600px] max-w-[90vw] transition-all duration-400",
          showDock
            ? "opacity-100 translate-x-[-50%] translate-y-0 pointer-events-auto"
            : "opacity-0 translate-x-[-50%] translate-y-[140px] pointer-events-none"
        )}
      >
        <div className="bg-white rounded-2xl shadow-[0_8px_40px_rgba(0,0,0,0.15)] border border-[#eee] px-5 py-3.5 flex items-center gap-4">
          <div className="shrink-0">
            <div className="text-[10px] uppercase tracking-wide text-[#888] font-semibold">
              Price
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-xl font-bold text-[#111]">
                ₹{price.toLocaleString("en-IN")}
              </span>
              {hasDisc && (
                <span className="text-sm text-[#9a9a9a] line-through">
                  ₹{mrp.toLocaleString("en-IN")}
                </span>
              )}
            </div>
          </div>

          <div className="relative flex-1">
            <button
              type="button"
              onClick={() => setDockOpen((o) => !o)}
              className="w-full flex items-center justify-between px-3 py-2 rounded-xl border border-[#e5e5e5] bg-[#fafafa] text-sm"
            >
              <span className="text-[#888] text-xs">Size</span>
              <span className="font-semibold text-[#111]">
                {activeVariant?.weight || "Select"}
              </span>
              <span className="text-xs">▼</span>
            </button>
            {dockOpen && (
              <div className="absolute bottom-full left-0 right-0 mb-2 bg-white border border-[#eee] rounded-xl shadow-lg overflow-hidden z-10">
                {variants.map((v, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      setVariantIdx(i);
                      setDockOpen(false);
                    }}
                    className={cn(
                      "w-full flex items-center justify-between px-4 py-2.5 text-sm hover:bg-[#f9f9f9]",
                      i === variantIdx && "bg-[#fff0f0]"
                    )}
                  >
                    <span className="font-medium">{v.weight}</span>
                    <span className="font-semibold">₹{v.price}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => handleAddToCart(false)}
            className="px-4 py-2.5 rounded-xl bg-[#1a1a1a] text-white text-sm font-semibold shrink-0"
          >
            Cart
          </button>
          <button
            type="button"
            onClick={() => handleAddToCart(true)}
            className="px-4 py-2.5 rounded-xl bg-[#E61D26] text-white text-sm font-semibold shrink-0"
          >
            Buy Now
          </button>
        </div>
      </div>

      {toast && (
        <div className="fixed bottom-20 md:bottom-8 left-1/2 -translate-x-1/2 z-[9000] bg-[#2d0a0a] text-white px-7 py-3.5 rounded-2xl text-sm font-semibold shadow-xl pointer-events-none">
          {toast}
        </div>
      )}
    </div>
  );
}
