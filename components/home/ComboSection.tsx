"use client";

import { useCallback, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import type { ComboDoc, CategoryProduct } from "@/lib/types/landing";
import { useCart } from "@/lib/hooks/useCart";
import { cn } from "@/lib/utils/cn";

interface ComboSectionProps {
  combo: ComboDoc;
  productsMap?: Record<string, CategoryProduct>;
}

const MAX_SELECT = 4;

export function ComboSection({ combo, productsMap = {} }: ComboSectionProps) {
  const items = combo.items ?? [];
  const max = combo.maxItems ?? MAX_SELECT;
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [toast, setToast] = useState<string | null>(null);
  const { addItem } = useCart();
  const router = useRouter();

  const toggle = useCallback(
    (id: string) => {
      setSelected((prev) => {
        const next = new Set(prev);
        if (next.has(id)) {
          next.delete(id);
        } else if (next.size < max) {
          next.add(id);
        }
        return next;
      });
    },
    [max]
  );

  const count = selected.size;
  const ready = count === max;
  const progress = Math.min(count / max, 1);
  const circumference = 2 * Math.PI * 20;
  const strokeDash = circumference * (1 - progress);

  const handleAddToCart = () => {
    if (!ready) return;
    const picked = items.filter((i) => selected.has(i.id));
    const itemsTotal = picked.reduce((sum, item) => {
      const fromMap = productsMap[item.id];
      return (
        sum +
        (Number(item.price) ||
          Number(fromMap?.minPrice) ||
          Number(fromMap?.variants?.[0]?.price) ||
          0)
      );
    }, 0);
    // One cart line per distinct selection, so different mixes stay separate
    const lineId = `combo:${combo.id}:${picked.map((i) => i.id).sort().join("+")}`;
    const first = picked[0];
    addItem({
      productId: lineId,
      uniqueId: lineId,
      name: combo.name || "Pickle Combo",
      image:
        first.image || productsMap[first.id]?.image || "https://placehold.co/200",
      price: Number(combo.price) || itemsTotal,
      weight: "combo",
      comboItems: picked.map((i) => ({
        id: i.id,
        name: i.name || productsMap[i.id]?.name || "Pickle",
      })),
      quantity: 1,
    });
    setToast(`🛒 ${combo.name || "Pickle Combo"} added to cart!`);
    setTimeout(() => setToast(null), 2500);
  };

  if (!items.length) return null;

  return (
    <div className="pickle-combo-section max-w-[1280px] mx-auto px-4 pb-12">
      <hr className="border-0 border-t border-[#e0e0e0] mb-7" />
      <h2 className="text-xl sm:text-[22px] font-bold text-[#111] mb-5 tracking-tight">
        {combo.name || "Build Your Combo"}
      </h2>

      <div className="combo-card--premium flex flex-wrap rounded-[32px] max-md:rounded-2xl overflow-hidden bg-white shadow-[0_30px_70px_rgba(74,14,14,0.15),0_4px_12px_rgba(0,0,0,0.05)] border border-[rgba(200,160,130,0.15)] relative">
        {/* Gold top bar */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#c41820] via-[#f5c842] to-[#c41820] z-[2]" />

        {/* Left brand panel */}
        <div className="combo-left-brand flex-[0_0_340px] max-lg:flex-[0_0_240px] max-md:flex-auto bg-[#350000] p-9 max-md:p-5 relative overflow-hidden flex flex-col">
          <div
            className="absolute inset-0 opacity-20 pointer-events-none"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23f5c842' fill-opacity='0.04'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
            }}
          />
          <div className="relative z-[1]">
            <p className="text-[#f5c842] text-xs font-semibold tracking-widest uppercase mb-2">
              Limited Offer
            </p>
            <h3 className="text-white text-2xl sm:text-3xl font-bold leading-tight mb-3 font-[family-name:var(--font-cormorant)]">
              Mix &amp; Match
            </h3>
            <p className="text-white/70 text-sm leading-relaxed mb-6">
              Pick any {max} pickles and save. Build your perfect spicy bundle.
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#f5c842]/15 text-[#f5c842] text-xs font-semibold">
              <span>💎</span> Premium Combo
            </div>
          </div>
        </div>

        {/* Right grid */}
        <div className="combo-right-grid flex-1 min-w-[280px] p-9 max-md:p-5 pl-[68px] max-lg:pl-12 max-md:pl-5 bg-[#fefcf9]">
          <p className="text-sm text-[var(--text-light)] mb-4">
            Select exactly <strong className="text-[var(--text-primary)]">{max}</strong>{" "}
            pickles
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4 mb-6">
            {items.map((item) => {
              const isSel = selected.has(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggle(item.id)}
                  className={cn(
                    "pickle-item-premium relative flex flex-col items-center gap-2 p-2 rounded-2xl border-2 transition-all text-left",
                    isSel
                      ? "border-[var(--brand-primary)] bg-red-50 shadow-md scale-[1.02]"
                      : "border-transparent bg-white hover:border-[var(--border-subtle)] hover:shadow-sm"
                  )}
                >
                  <div className="w-full aspect-square rounded-xl overflow-hidden bg-[var(--surface-light)] relative">
                    <Image
                      src={item.image || "https://placehold.co/200"}
                      alt={item.name}
                      fill
                      sizes="(max-width: 640px) 25vw, 150px"
                      className="object-cover"
                    />
                    {isSel && (
                      <div className="absolute inset-0 bg-[var(--brand-primary)]/20 flex items-center justify-center">
                        <span className="w-8 h-8 rounded-full bg-[var(--brand-primary)] text-white flex items-center justify-center text-lg font-bold">
                          ✓
                        </span>
                      </div>
                    )}
                  </div>
                  <span className="text-xs sm:text-sm font-medium text-center line-clamp-2 text-[var(--text-primary)]">
                    {item.name}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Progress + actions */}
          <div className="flex flex-wrap items-center gap-4 justify-between">
            <div className="flex items-center gap-3">
              <div className="relative w-12 h-12">
                <svg className="w-12 h-12 -rotate-90" viewBox="0 0 48 48">
                  <circle
                    cx="24"
                    cy="24"
                    r="20"
                    fill="none"
                    stroke="#e5e5e5"
                    strokeWidth="4"
                  />
                  <circle
                    cx="24"
                    cy="24"
                    r="20"
                    fill="none"
                    stroke="var(--brand-primary)"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDash}
                    className="transition-all duration-300"
                  />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center text-sm font-bold">
                  {count}
                </span>
              </div>
              <div className="text-sm text-[var(--text-secondary)]">
                {ready ? (
                  <span className="text-[var(--success-color)] font-semibold">
                    Combo unlocked!
                  </span>
                ) : (
                  <>
                    Select <strong>{max - count}</strong> more to unlock
                  </>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-2 w-full sm:w-auto">
              {!ready ? (
                <button
                  type="button"
                  disabled
                  className="flex-1 sm:flex-none px-5 py-3 rounded-xl bg-[#1a1a1a]/40 text-white text-sm font-medium cursor-not-allowed"
                >
                  Select {max} pickles
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={handleAddToCart}
                    className="flex-1 sm:flex-none px-5 py-3 rounded-xl bg-[#1a1a1a] text-white text-sm font-medium hover:bg-[#333] transition-colors"
                  >
                    🛒 Add to Cart
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      handleAddToCart();
                      router.push("/checkout");
                    }}
                    className="flex-1 sm:flex-none px-6 py-3 rounded-xl bg-[var(--brand-primary)] text-white text-sm font-semibold hover:bg-[var(--brand-secondary)] transition-colors"
                  >
                    Buy Now
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {toast && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[9000] bg-[#2d0a0a] text-white px-7 py-3.5 rounded-2xl text-sm font-semibold shadow-xl pointer-events-none">
          {toast}
        </div>
      )}
    </div>
  );
}
