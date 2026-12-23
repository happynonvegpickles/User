import { cn } from "@/lib/utils/cn";

interface SkeletonProps {
  className?: string;
  /** Optional shape preset */
  variant?: "text" | "circular" | "rectangular" | "card";
}

/**
 * Simple skeleton placeholder matching the original site's loading feel.
 * Use while products / landing data is loading.
 */
export function Skeleton({ className, variant = "rectangular" }: SkeletonProps) {
  const base = "animate-pulse bg-[var(--surface-light)]";

  if (variant === "text") {
    return (
      <div
        className={cn(base, "h-4 rounded w-full", className)}
        aria-hidden
      />
    );
  }

  if (variant === "circular") {
    return (
      <div
        className={cn(base, "rounded-full", className)}
        aria-hidden
      />
    );
  }

  if (variant === "card") {
    return (
      <div
        className={cn(
          "rounded-xl border border-[var(--border-subtle)] overflow-hidden bg-white",
          className
        )}
        aria-hidden
      >
        <div className={cn(base, "aspect-square w-full")} />
        <div className="p-4 space-y-3">
          <div className={cn(base, "h-4 rounded w-3/4")} />
          <div className={cn(base, "h-4 rounded w-1/2")} />
          <div className={cn(base, "h-6 rounded w-1/3 mt-2")} />
        </div>
      </div>
    );
  }

  // rectangular (default)
  return (
    <div className={cn(base, "rounded-lg", className)} aria-hidden />
  );
}

/** Grid of product card skeletons */
export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <Skeleton key={i} variant="card" />
      ))}
    </div>
  );
}

/** Home page hero skeleton */
export function HeroSkeleton() {
  return (
    <div className="w-full aspect-[21/9] max-h-[420px] rounded-2xl overflow-hidden">
      <Skeleton className="w-full h-full rounded-none" />
    </div>
  );
}
