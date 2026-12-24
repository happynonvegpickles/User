import type { CategoryProduct } from "@/lib/types/landing";

const RV_KEY = "hnvp_recently_viewed";
const MAX = 8;

export interface RVItem {
  id: string;
  name: string;
  image?: string;
  minPrice?: number;
  maxPrice?: number;
}

export function getRecentlyViewed(): RVItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(RV_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function addRecentlyViewed(item: RVItem) {
  if (typeof window === "undefined") return;
  try {
    const list = getRecentlyViewed().filter((x) => x.id !== item.id);
    list.unshift(item);
    localStorage.setItem(RV_KEY, JSON.stringify(list.slice(0, MAX)));
  } catch {
    /* ignore */
  }
}

export function clearRecentlyViewed() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(RV_KEY);
}

/** Map CategoryProduct-like to RVItem */
export function toRVItem(p: {
  id: string;
  name: string;
  image?: string;
  minPrice?: number;
  maxPrice?: number;
}): RVItem {
  return {
    id: p.id,
    name: p.name,
    image: p.image,
    minPrice: p.minPrice,
    maxPrice: p.maxPrice,
  };
}
