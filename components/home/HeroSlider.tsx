"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import type { HeroSlide } from "@/lib/types/landing";
import { cn } from "@/lib/utils/cn";

interface HeroSliderProps {
  slides: HeroSlide[];
  autoplayMs?: number;
}

function slideSrc(s: HeroSlide, isMobile: boolean): string {
  if (isMobile) {
    return s.mobileImg || s.image || s.desktopImg || "";
  }
  return s.desktopImg || s.image || s.mobileImg || "";
}

export function HeroSlider({ slides, autoplayMs = 5000 }: HeroSliderProps) {
  const [index, setIndex] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const count = slides.length;

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 768px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const go = useCallback(
    (dir: number) => {
      if (count <= 1) return;
      setIndex((i) => (i + dir + count) % count);
    },
    [count]
  );

  useEffect(() => {
    if (count <= 1) return;
    const id = setInterval(() => go(1), autoplayMs);
    return () => clearInterval(id);
  }, [count, autoplayMs, go]);

  if (!slides.length) return null;

  return (
    <section
      className={cn(
        "hero-slider relative w-full overflow-hidden bg-[#111]",
        "aspect-[16/7] max-md:aspect-[4/5]",
        "rounded-b-[40px] max-md:rounded-b-[28px]"
      )}
      aria-roledescription="carousel"
      aria-label="Promotional banners"
    >
      <div className="relative w-full h-full">
        {slides.map((s, i) => {
          const src = slideSrc(s, isMobile);
          if (!src) return null;
          return (
            <div
              key={i}
              className={cn(
                "absolute inset-0 transition-opacity duration-500",
                i === index
                  ? "opacity-100 z-[1]"
                  : "opacity-0 z-0 pointer-events-none"
              )}
              role="group"
              aria-roledescription="slide"
              aria-label={`Slide ${i + 1} of ${count}`}
              aria-hidden={i !== index}
            >
              <Image
                src={src}
                alt={s.title || s.btnName || `Banner ${i + 1}`}
                fill
                sizes="100vw"
                className="object-cover"
                priority={i === 0}
              />
              {s.btnName && s.btnLink && (
                <div className="absolute bottom-11 left-13 max-md:bottom-6 max-md:left-1/2 max-md:-translate-x-1/2">
                  <a
                    href={s.btnLink}
                    className="inline-flex items-center justify-center px-8 py-3 rounded-full bg-[var(--brand-primary)] text-white font-semibold text-sm sm:text-base shadow-lg hover:bg-[var(--brand-secondary)] transition-colors"
                  >
                    {s.btnName}
                  </a>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {count > 1 && (
        <>
          <button
            type="button"
            aria-label="Previous slide"
            onClick={() => go(-1)}
            className="slider-arrow absolute top-1/2 left-4 -translate-y-1/2 z-[4] w-12 h-12 max-md:w-9 max-md:h-9 rounded-full flex items-center justify-center bg-white/12 text-white border border-white/25 backdrop-blur-md hover:bg-[var(--brand-primary)]/75 hover:border-[var(--brand-primary)] hover:scale-105 transition-all"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden>
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>
          <button
            type="button"
            aria-label="Next slide"
            onClick={() => go(1)}
            className="slider-arrow absolute top-1/2 right-4 -translate-y-1/2 z-[4] w-12 h-12 max-md:w-9 max-md:h-9 rounded-full flex items-center justify-center bg-white/12 text-white border border-white/25 backdrop-blur-md hover:bg-[var(--brand-primary)]/75 hover:border-[var(--brand-primary)] hover:scale-105 transition-all"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden>
              <path d="M9 18l6-6-6-6" />
            </svg>
          </button>

          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-[4] flex gap-2">
            {slides.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Go to slide ${i + 1}`}
                aria-current={i === index}
                onClick={() => setIndex(i)}
                className={cn(
                  "w-2 h-2 rounded-full transition-all",
                  i === index ? "bg-white w-6" : "bg-white/50 hover:bg-white/80"
                )}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
