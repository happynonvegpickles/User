"use client";

import { useCallback, useEffect, useState } from "react";
import {
  collectionGroup,
  getDocs,
  query,
  limit as fbLimit,
} from "firebase/firestore";
import { getClientDb } from "@/lib/firebase/client";
import type { Product } from "@/lib/types/product";

/**
 * Fetches products via collectionGroup('products') – same approach as the original HTML.
 * Caches in memory for the session so search / multiple components share data.
 */
let cachedProducts: Product[] | null = null;
let fetchPromise: Promise<Product[]> | null = null;

async function fetchAllProducts(): Promise<Product[]> {
  if (cachedProducts) return cachedProducts;
  if (fetchPromise) return fetchPromise;

  fetchPromise = (async () => {
    const db = getClientDb();
    const snap = await getDocs(collectionGroup(db, "products"));
    const map = new Map<string, Product>();

    snap.docs.forEach((d) => {
      const data = d.data() as Product;
      if (data.productId && !map.has(data.productId)) {
        map.set(data.productId, data);
      }
    });

    cachedProducts = Array.from(map.values());
    return cachedProducts;
  })();

  try {
    return await fetchPromise;
  } finally {
    fetchPromise = null;
  }
}

export function useProducts() {
  const [products, setProducts] = useState<Product[]>(cachedProducts ?? []);
  const [loading, setLoading] = useState(!cachedProducts);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (cachedProducts) {
      setProducts(cachedProducts);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);

    fetchAllProducts()
      .then((list) => {
        if (!cancelled) {
          setProducts(list);
          setError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          console.error(err);
          setError(err?.message ?? "Failed to load products");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const search = useCallback(
    (query: string, max = 6): Product[] => {
      if (!query || query.length < 2) return [];
      const q = query.toLowerCase();
      return products
        .filter((p) => p.name?.toLowerCase().includes(q))
        .slice(0, max);
    },
    [products]
  );

  const getById = useCallback(
    (id: string): Product | undefined =>
      products.find((p) => p.productId === id),
    [products]
  );

  const getByCategory = useCallback(
    (category: string): Product[] =>
      products.filter(
        (p) => p.category?.toLowerCase() === category.toLowerCase()
      ),
    [products]
  );

  return {
    products,
    loading,
    error,
    search,
    getById,
    getByCategory,
    refresh: () => {
      cachedProducts = null;
      return fetchAllProducts().then(setProducts);
    },
  };
}
