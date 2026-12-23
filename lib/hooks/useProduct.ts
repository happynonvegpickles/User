"use client";

import { useEffect, useState } from "react";
import { doc, getDoc } from "firebase/firestore";
import { getClientDb } from "@/lib/firebase/client";
import type { ProductDoc } from "@/lib/types/product";

export function useProduct(productId: string | undefined) {
  const [product, setProduct] = useState<ProductDoc | null>(null);
  const [categoryName, setCategoryName] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!productId) {
      setNotFound(true);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);
    setNotFound(false);

    (async () => {
      try {
        const db = getClientDb();
        const snap = await getDoc(doc(db, "products", productId));
        if (cancelled) return;

        if (!snap.exists() || snap.data().isavailable === false) {
          setNotFound(true);
          setProduct(null);
          return;
        }

        const data = { id: snap.id, ...snap.data() } as ProductDoc;
        setProduct(data);

        if (data.categoryId) {
          const catSnap = await getDoc(doc(db, "categories", data.categoryId));
          if (!cancelled && catSnap.exists()) {
            setCategoryName((catSnap.data().name as string) || null);
          }
        }
      } catch (err) {
        if (!cancelled) {
          console.error("[useProduct]", err);
          setError(
            err instanceof Error ? err.message : "Failed to load product"
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [productId]);

  return { product, categoryName, loading, error, notFound };
}
