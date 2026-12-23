"use client";

import { useEffect, useState } from "react";
import {
  collection,
  doc,
  getDoc,
  getDocs,
} from "firebase/firestore";
import { getClientDb } from "@/lib/firebase/client";
import type { CategoryDoc, CategoryProduct, LandingMaster } from "@/lib/types/landing";

export interface ShopCategory {
  id: string;
  name: string;
  image?: string;
  products: CategoryProduct[];
}

export interface ShopCatalog {
  categories: ShopCategory[];
  /** Flattened unique products with category id */
  allProducts: Array<CategoryProduct & { categoryId: string; categoryName: string }>;
  priceMax: number;
}

const EMPTY: ShopCatalog = {
  categories: [],
  allProducts: [],
  priceMax: 2000,
};

let cached: ShopCatalog | null = null;
let fetchPromise: Promise<ShopCatalog> | null = null;

async function fetchCatalog(): Promise<ShopCatalog> {
  if (cached) return cached;
  if (fetchPromise) return fetchPromise;

  fetchPromise = (async () => {
    const db = getClientDb();
    const [masterSnap, catsSnap] = await Promise.all([
      getDoc(doc(db, "landing_page", "master")),
      getDocs(collection(db, "categories")),
    ]);

    let orderedCatIds: string[] = [];
    if (masterSnap.exists()) {
      const md = masterSnap.data() as LandingMaster;
      const cfg = md.config ?? {};
      orderedCatIds = (cfg.categories ?? [])
        .filter((c) => c.isVisible !== false)
        .map((c) => c.id);
    }

    const rawCats = catsSnap.docs
      .map((d) => ({ id: d.id, ...d.data() }) as CategoryDoc)
      .filter(
        (c) =>
          c.isavailable !== false &&
          (c as CategoryDoc & { enabled?: boolean }).enabled !== false
      );

    const orderedMap = new Map<string, CategoryDoc & { _order: number }>();
    orderedCatIds.forEach((id, i) => {
      const cat = rawCats.find((c) => c.id === id);
      if (cat) orderedMap.set(id, { ...cat, _order: i });
    });
    rawCats.forEach((cat) => {
      if (!orderedMap.has(cat.id)) {
        orderedMap.set(cat.id, { ...cat, _order: 999 });
      }
    });

    const sorted = Array.from(orderedMap.values()).sort(
      (a, b) => a._order - b._order
    );

    const categories: ShopCategory[] = sorted
      .map((cat) => {
        const prods = cat.products
          ? (Object.values(cat.products) as CategoryProduct[]).filter(
              (p) => p.isavailable !== false
            )
          : [];
        return {
          id: cat.id,
          name: cat.name,
          image: cat.image,
          products: prods,
        };
      })
      .filter((c) => c.products.length > 0);

    let priceMax = 0;
    const allProducts: ShopCatalog["allProducts"] = [];
    categories.forEach((cat) => {
      cat.products.forEach((p) => {
        if (p.maxPrice != null && p.maxPrice > priceMax) priceMax = p.maxPrice;
        if (p.minPrice != null && p.minPrice > priceMax) priceMax = p.minPrice;
        allProducts.push({
          ...p,
          categoryId: cat.id,
          categoryName: cat.name,
        });
      });
    });
    priceMax = Math.ceil(priceMax / 100) * 100 || 2000;

    const result: ShopCatalog = { categories, allProducts, priceMax };
    cached = result;
    return result;
  })();

  try {
    return await fetchPromise;
  } finally {
    fetchPromise = null;
  }
}

export function useShopCatalog() {
  const [data, setData] = useState<ShopCatalog>(cached ?? EMPTY);
  const [loading, setLoading] = useState(!cached);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (cached) {
      setData(cached);
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    fetchCatalog()
      .then((d) => {
        if (!cancelled) {
          setData(d);
          setError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          console.error("[useShopCatalog]", err);
          setError(err?.message ?? "Failed to load shop");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return {
    data,
    loading,
    error,
    refresh: () => {
      cached = null;
      return fetchCatalog().then(setData);
    },
  };
}
