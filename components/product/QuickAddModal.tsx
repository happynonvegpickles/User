"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { doc, getDoc } from "firebase/firestore";
import { getClientDb } from "@/lib/firebase/client";
import { MAX_QUANTITY } from "@/lib/pricing";
import { useCart } from "@/lib/hooks/useCart";
import { useWishlist } from "@/lib/hooks/useWishlist";
import { useAuth } from "@/lib/hooks/useAuth";
import { useAuthModal } from "@/components/auth/AuthModalContext";
import { getBadge } from "@/lib/constants/badges";
import type { ProductDoc } from "@/lib/types/product";
import { cn } from "@/lib/utils/cn";

interface QuickAddModalProps {
  productId: string | null;
  onClose: () => void;
}

const PLACEHOLDER = "https://placehold.co/400x500?text=Pickle";

export function QuickAddModal({ productId, onClose }: QuickAddModalProps) {
  const { addItem } = useCart();
  const { isAuthenticated } = useAuth();
  const { openAuthModal } = useAuthModal();
  const { isInWishlist, toggleWishlist } = useWishlist();

  const [product, setProduct] = useState<ProductDoc | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [variantIdx, setVariantIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [toast, setToast] = useState<string | null>(null);
  const [wlBusy, setWlBusy] = useState(false);
  const [descOpen, setDescOpen] = useState(false);

  useEffect(() => {
    if (!productId) {
      setProduct(null);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    setVariantIdx(0);
    setQty(1);
    setDescOpen(false);

    (async () => {
      try {
        const db = getClientDb();
        const snap = await getDoc(doc(db, "products", productId));
        if (cancelled) return;
        if (!snap.exists() || snap.data().isavailable === false) {
          setError("Product not found");
          setProduct(null);
          return;
        }
        setProduct({ id: snap.id, ...snap.data() } as ProductDoc);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load");
          setProduct(null);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [productId]);

  useEffect(() => {
    if (!productId) return;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [productId]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    if (!productId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [productId, onClose]);

  const variants = useMemo(() => {
    if (!product) return [];
    if (product.variants?.length) return product.variants;
    return [
      {
        weight: "Default",
        price: product.minPrice ?? 0,
        mrp: product.maxPrice,
      },
    ];
  }, [product]);

  const active = variants[variantIdx] ?? variants[0];
  const price = Number(active?.price ?? 0);
  const mrp = Number(active?.mrp ?? 0);
  const hasDisc = mrp > price && price > 0;
  const discPct = hasDisc ? Math.round(((mrp - price) / mrp) * 100) : 0;

  if (!productId) return null;

  const handleAdd = (redirect = false) => {
    if (!product || !active) return;
    addItem({
      productId: product.id,
      name: product.name,
      image: product.image || PLACEHOLDER,
      price,
      weight: active.weight || "default",
      quantity: qty,
    });
    setToast(`🛒 ${active.weight || "Item"} added to cart!`);
    if (redirect) {
      window.location.href = "/checkout";
    } else {
      setTimeout(onClose, 500);
    }
  };

  const handleWishlist = async () => {
    if (!product) return;
    if (!isAuthenticated) {
      openAuthModal("login");
      return;
    }
    setWlBusy(true);
    try {
      await toggleWishlist(product.id, {
        name: product.name,
        image: product.image,
      });
      setToast(
        isInWishlist(product.id)
          ? "Removed from wishlist"
          : "Added to wishlist"
      );
    } finally {
      setWlBusy(false);
    }
  };

  const inWl = product ? isInWishlist(product.id) : false;
  const title = product?.longName || product?.name || "";
  const desc = product?.description || "Authentic homemade style pickle.";

  return (
    <div
      className="fixed inset-0 z-[8000] flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-[6px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Quick add to cart"
    >
      <div className="bg-white w-full max-w-[540px] rounded-t-[28px] sm:rounded-[28px] max-h-[92vh] sm:max-h-[88vh] overflow-y-auto shadow-2xl mx-0 sm:mx-4">
        {/* Handle */}
        <div className="flex justify-center pt-3.5 pb-1.5 sm:hidden">
          <div className="w-10 h-1 rounded bg-[#e0e0e0]" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 pb-4 border-b border-[#f0f0f0]">
          <span className="text-lg font-bold text-[#111]">Quick Add</span>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-[#f5f5f5] flex items-center justify-center text-[#444] hover:bg-red-50 hover:text-[var(--brand-primary)] transition-colors"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        {loading && (
          <div className="p-10 text-center text-[#888] text-sm font-medium">
            Loading product…
          </div>
        )}

        {error && (
          <div className="p-10 text-center text-[#888] text-sm">{error}</div>
        )}

        {!loading && !error && product && (
          <div className="pb-8">
            {/* Product row */}
            <div className="flex gap-4 px-5 pt-5">
              <div className="relative w-[110px] aspect-[4/5] rounded-2xl overflow-hidden bg-[#f8f2ec] shrink-0">
                <Image
                  src={product.image || PLACEHOLDER}
                  alt={title}
                  fill
                  sizes="110px"
                  className="object-cover"
                />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-[17px] font-bold text-[#111] leading-snug mb-1.5">
                  {title}
                </h3>
                {product.badges && product.badges.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-2">
                    {product.badges.slice(0, 3).map((key) => {
                      const b = getBadge(key);
                      if (!b) return null;
                      return (
                        <span
                          key={key}
                          className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[var(--surface-light)] border border-[var(--border-subtle)]"
                        >
                          {b.icon} {b.label}
                        </span>
                      );
                    })}
                  </div>
                )}
                <div className="flex items-baseline gap-2 flex-wrap">
                  <span className="text-[22px] font-bold text-[#111]">
                    ₹{price.toLocaleString("en-IN")}
                  </span>
                  {hasDisc && (
                    <>
                      <span className="text-sm text-[#999] line-through">
                        ₹{mrp.toLocaleString("en-IN")}
                      </span>
                      <span className="text-xs font-bold bg-[#ffe6e6] text-[var(--brand-primary)] px-2 py-0.5 rounded-full border border-[#f5c2c2]">
                        Save {discPct}%
                      </span>
                    </>
                  )}
                </div>
                <p className="text-xs text-[#888] mt-1">Incl. of all taxes</p>
              </div>
            </div>

            {/* Description */}
            {desc && (
              <div className="px-5 pt-3.5">
                <p
                  className={cn(
                    "text-sm text-[#555] leading-relaxed",
                    !descOpen && "line-clamp-2"
                  )}
                >
                  {desc}
                </p>
                <button
                  type="button"
                  onClick={() => setDescOpen((v) => !v)}
                  className="text-[13px] font-semibold text-[var(--brand-primary)] underline underline-offset-2 mt-1"
                >
                  {descOpen ? "View less" : "View more"}
                </button>
              </div>
            )}

            {/* Variants */}
            {variants.length > 0 && (
              <div className="px-5 pt-4">
                <div className="text-sm font-bold text-[#111] mb-2.5">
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
                          "min-w-[70px] px-3.5 py-2 rounded-[10px] border text-left transition-all",
                          i === variantIdx
                            ? "border-2 border-[var(--brand-primary)] bg-[#fffbfb] shadow-[0_0_0_3px_rgba(230,29,38,0.08)]"
                            : "border-[1.5px] border-[#e6e6e6] bg-white hover:border-[var(--brand-primary)]"
                        )}
                      >
                        <div className="text-[13px] font-semibold text-[#111]">
                          {v.weight}
                        </div>
                        <div className="text-[13px] font-bold text-[#111] mt-0.5">
                          ₹{vp}
                          {hd && (
                            <>
                              {" "}
                              <span className="text-[11px] text-[#aaa] line-through font-normal">
                                ₹{vm}
                              </span>{" "}
                              <span className="text-[11px] text-[var(--brand-primary)] font-bold">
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
            <div className="flex items-center gap-3.5 px-5 pt-4">
              <span className="text-sm font-bold text-[#111]">Quantity</span>
              <div className="flex items-center border-[1.5px] border-[#e0e0e0] rounded-full overflow-hidden">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="w-10 h-10 flex items-center justify-center text-lg font-semibold hover:bg-[#f5f5f5]"
                >
                  −
                </button>
                <span className="w-11 text-center font-bold text-base">
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(MAX_QUANTITY, q + 1))}
                  className="w-10 h-10 flex items-center justify-center text-lg font-semibold hover:bg-[#f5f5f5]"
                >
                  +
                </button>
              </div>
            </div>

            {/* Actions */}
            <div className="px-5 pt-[18px] flex flex-col gap-2.5">
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => handleAdd(false)}
                  className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-[14px] bg-[#1a1a1a] text-white text-[15px] font-semibold hover:bg-[#333] transition-colors"
                >
                  🛒 Add to Cart
                </button>
                <button
                  type="button"
                  disabled={wlBusy}
                  onClick={handleWishlist}
                  className={cn(
                    "px-4 py-3.5 rounded-[14px] text-[15px] font-semibold border-[1.5px] transition-colors",
                    inWl
                      ? "bg-[var(--brand-primary)] text-white border-[var(--brand-primary)]"
                      : "bg-[#fff0f0] text-[var(--brand-primary)] border-[#fca5a5] hover:bg-[var(--brand-primary)] hover:text-white"
                  )}
                >
                  ♥ {inWl ? "Wishlisted" : "Wishlist"}
                </button>
              </div>
              <Link
                href={`/product/${product.id}`}
                onClick={onClose}
                className="flex items-center justify-center gap-2 py-3.5 rounded-[14px] bg-[#f5f5f5] text-[#1a1a1a] text-[15px] font-semibold border border-[#ddd] hover:bg-[#fff0f0] hover:border-[var(--brand-primary)] hover:text-[var(--brand-primary)] transition-colors"
              >
                👁 View Full Details
              </Link>
              <button
                type="button"
                onClick={() => handleAdd(true)}
                className="w-full flex items-center justify-center gap-2 py-4 rounded-[14px] bg-[var(--brand-primary)] text-white text-base font-semibold shadow-[0_4px_14px_rgba(230,29,38,0.3)] hover:bg-[var(--brand-secondary)] transition-colors"
              >
                Buy Now
              </button>
            </div>
          </div>
        )}

        {toast && (
          <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[9000] bg-[#2d0a0a] text-white px-7 py-3.5 rounded-2xl text-sm font-semibold shadow-xl">
            {toast}
          </div>
        )}
      </div>
    </div>
  );
}
