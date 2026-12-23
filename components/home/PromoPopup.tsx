"use client";

import { useEffect, useState } from "react";
import type { PromoPopupConfig } from "@/lib/types/landing";
import { cn } from "@/lib/utils/cn";

const STORAGE_KEY = "hnvp_popup_seen";

interface PromoPopupProps {
  config: PromoPopupConfig;
}

export function PromoPopup({ config }: PromoPopupProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!config.isEnabled) return;

    const freq = config.frequency || "session";
    if (freq === "session" && sessionStorage.getItem(STORAGE_KEY)) return;
    if (freq === "daily") {
      const last = localStorage.getItem(STORAGE_KEY);
      if (last && (Date.now() - parseInt(last, 10)) / 86400000 < 1) return;
    }

    // slight delay so page paints first
    const t = setTimeout(() => setOpen(true), 800);
    return () => clearTimeout(t);
  }, [config]);

  const close = () => {
    setOpen(false);
    const freq = config.frequency || "session";
    if (freq === "session") sessionStorage.setItem(STORAGE_KEY, "1");
    else if (freq === "daily") localStorage.setItem(STORAGE_KEY, String(Date.now()));
    else localStorage.setItem(STORAGE_KEY, String(Date.now()));
  };

  if (!open) return null;

  const hasContent = !!(config.title || config.message || config.btnText);

  return (
    <div
      className="fixed inset-0 z-[2000] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="promo-title"
      onClick={close}
    >
      <div
        className={cn(
          "relative bg-white rounded-2xl overflow-hidden shadow-2xl max-w-md w-full",
          "animate-in fade-in zoom-in-95 duration-200"
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={close}
          className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-black/40 text-white flex items-center justify-center hover:bg-black/60 transition-colors"
          aria-label="Close"
        >
          ✕
        </button>

        {config.image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={config.image}
            alt={config.title || "Promotion"}
            className="w-full aspect-[16/10] object-cover"
          />
        )}

        {hasContent && (
          <div className="p-6 text-center">
            {config.title && (
              <h2
                id="promo-title"
                className="text-xl font-bold text-[var(--text-primary)] mb-2"
              >
                {config.title}
              </h2>
            )}
            {config.message && (
              <p className="text-sm text-[var(--text-secondary)] mb-5 leading-relaxed">
                {config.message}
              </p>
            )}
            {config.btnText && (
              <a
                href={config.btnLink || "#"}
                onClick={close}
                className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-[var(--brand-primary)] text-white font-semibold text-sm hover:bg-[var(--brand-secondary)] transition-colors"
              >
                {config.btnText}
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
