"use client";

import { useEffect, useRef } from "react";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { getClientDb } from "@/lib/firebase/client";
import { useAuth } from "@/lib/hooks/useAuth";
import {
  useCart,
  mergeCartItems,
  replaceLocalCart,
} from "@/lib/hooks/useCart";
import { CART_STORAGE_KEY } from "@/lib/firebase/config";
import type { CartItem } from "@/lib/types/product";

/**
 * Keeps localStorage cart in sync with users/{uid}.cart when logged in.
 * - On login: merge cloud + local, write both
 * - On cart change: debounced write to Firestore
 */
export function CartCloudSync() {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const { cart } = useCart();
  const syncedUid = useRef<string | null>(null);
  const skipNextWrite = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Merge on login / user change
  useEffect(() => {
    if (authLoading) return;
    if (!isAuthenticated || !user) {
      syncedUid.current = null;
      return;
    }
    if (syncedUid.current === user.uid) return;

    let cancelled = false;
    (async () => {
      try {
        const db = getClientDb();
        const ref = doc(db, "users", user.uid);
        const snap = await getDoc(ref);
        const cloudItems: CartItem[] = Array.isArray(snap.data()?.cart)
          ? (snap.data()!.cart as CartItem[])
          : [];

        // Local cart at merge time
        const localRaw =
          typeof window !== "undefined"
            ? localStorage.getItem(CART_STORAGE_KEY)
            : null;
        let localItems: CartItem[] = [];
        try {
          localItems = localRaw ? JSON.parse(localRaw) : [];
          if (!Array.isArray(localItems)) localItems = [];
        } catch {
          localItems = [];
        }

        const merged = mergeCartItems(cloudItems, localItems);
        if (cancelled) return;

        skipNextWrite.current = true;
        replaceLocalCart(merged);
        syncedUid.current = user.uid;

        await setDoc(
          ref,
          {
            cart: merged,
            cartUpdatedAt: serverTimestamp(),
          },
          { merge: true }
        );
      } catch (err) {
        console.error("[CartCloudSync] merge failed", err);
        // Still mark synced so we don't loop forever
        syncedUid.current = user.uid;
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [authLoading, isAuthenticated, user]);

  // Debounced cloud write on cart changes (after initial sync)
  useEffect(() => {
    if (!isAuthenticated || !user || syncedUid.current !== user.uid) return;
    if (skipNextWrite.current) {
      skipNextWrite.current = false;
      return;
    }

    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const db = getClientDb();
      setDoc(
        doc(db, "users", user.uid),
        {
          cart,
          cartUpdatedAt: serverTimestamp(),
        },
        { merge: true }
      ).catch((err) => console.error("[CartCloudSync] write failed", err));
    }, 600);

    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [cart, isAuthenticated, user]);

  return null;
}
