"use client";

import { useCallback, useEffect, useState } from "react";
import {
  collection,
  doc,
  getDocs,
  setDoc,
  deleteDoc,
  onSnapshot,
} from "firebase/firestore";
import { getClientDb } from "@/lib/firebase/client";
import { useAuth } from "@/lib/hooks/useAuth";

/**
 * Wishlist is stored per-user in Firestore:
 * users/{uid}/wishlist/{productId}
 *
 * When not logged in, wishlist is empty (or can be extended to localStorage later).
 */
export function useWishlist() {
  const { user, isAuthenticated } = useAuth();
  const [wishlist, setWishlist] = useState<string[]>([]); // productIds
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isAuthenticated || !user) {
      setWishlist([]);
      return;
    }

    setLoading(true);
    const db = getClientDb();
    const colRef = collection(db, "users", user.uid, "wishlist");

    const unsub = onSnapshot(
      colRef,
      (snap) => {
        const ids = snap.docs.map((d) => d.id);
        setWishlist(ids);
        setLoading(false);
      },
      (err) => {
        console.error("Wishlist listener error:", err);
        setLoading(false);
      }
    );

    return () => unsub();
  }, [isAuthenticated, user]);

  const isInWishlist = useCallback(
    (productId: string) => wishlist.includes(productId),
    [wishlist]
  );

  const addToWishlist = useCallback(
    async (productId: string, productData?: Record<string, unknown>) => {
      if (!user) return;
      const db = getClientDb();
      await setDoc(doc(db, "users", user.uid, "wishlist", productId), {
        productId,
        addedAt: new Date().toISOString(),
        ...productData,
      });
    },
    [user]
  );

  const removeFromWishlist = useCallback(
    async (productId: string) => {
      if (!user) return;
      const db = getClientDb();
      await deleteDoc(doc(db, "users", user.uid, "wishlist", productId));
    },
    [user]
  );

  const toggleWishlist = useCallback(
    async (productId: string, productData?: Record<string, unknown>) => {
      if (isInWishlist(productId)) {
        await removeFromWishlist(productId);
      } else {
        await addToWishlist(productId, productData);
      }
    },
    [isInWishlist, addToWishlist, removeFromWishlist]
  );

  return {
    wishlist,
    loading,
    isInWishlist,
    addToWishlist,
    removeFromWishlist,
    toggleWishlist,
    count: wishlist.length,
  };
}
