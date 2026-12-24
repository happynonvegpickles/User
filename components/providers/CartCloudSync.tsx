"use client";

import { useEffect, useRef, useState } from "react";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { getClientDb } from "@/lib/firebase/client";
import { useAuth } from "@/lib/hooks/useAuth";
import { useCart, replaceLocalCart } from "@/lib/hooks/useCart";
import { resolveCart } from "@/lib/cart-sync";
import { CART_STORAGE_KEY, CART_OWNER_KEY, CART_DIRTY_KEY } from "@/lib/firebase/config";
import type { CartItem } from "@/lib/types/product";

function readLocal(): CartItem[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/** Save to the cloud; clear the dirty flag only if nothing changed meanwhile. */
async function saveCart(uid: string, items: CartItem[]) {
  const sent = JSON.stringify(items);
  await setDoc(
    doc(getClientDb(), "users", uid),
    { cart: JSON.parse(sent), cartUpdatedAt: serverTimestamp() },
    { merge: true }
  );
  if (JSON.stringify(readLocal()) === sent) localStorage.removeItem(CART_DIRTY_KEY);
}

/**
 * Keeps localStorage cart in sync with users/{uid}.cart when logged in.
 * - On page load: resolveCart() picks the right cart (never adds quantities)
 * - On cart change: debounced write to Firestore
 * - On sign out: the local copy is cleared
 */
export function CartCloudSync() {
  const { user, loading: authLoading } = useAuth();
  const { cart } = useCart();
  const [syncedUid, setSyncedUid] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const uid = user?.uid ?? null;

  useEffect(() => {
    if (authLoading) return;
    if (!uid) {
      if (localStorage.getItem(CART_OWNER_KEY)) {
        localStorage.removeItem(CART_OWNER_KEY);
        localStorage.removeItem(CART_DIRTY_KEY);
        replaceLocalCart([]);
      }
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const snap = await getDoc(doc(getClientDb(), "users", uid));
        if (cancelled) return;
        const cloud = snap.data()?.cart;
        const next = resolveCart({
          cloud: Array.isArray(cloud) ? (cloud as CartItem[]) : [],
          local: readLocal(),
          owner: localStorage.getItem(CART_OWNER_KEY),
          uid,
          dirty: localStorage.getItem(CART_DIRTY_KEY) === "1",
        });
        localStorage.setItem(CART_OWNER_KEY, uid);
        replaceLocalCart(next);
        await saveCart(uid, next);
        if (!cancelled) setSyncedUid(uid);
      } catch (err) {
        // Leave unsynced so a failed read can never overwrite the cloud cart
        console.error("[CartCloudSync] sync failed", err);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [authLoading, uid]);

  useEffect(() => {
    if (!uid || syncedUid !== uid) return;
    if (localStorage.getItem(CART_DIRTY_KEY) !== "1") return;

    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      saveCart(uid, cart).catch((err) => console.error("[CartCloudSync] write failed", err));
    }, 600);

    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [cart, uid, syncedUid]);

  return null;
}
