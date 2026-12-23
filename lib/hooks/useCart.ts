"use client";

import { useCallback, useSyncExternalStore } from "react";
import { CART_STORAGE_KEY } from "@/lib/firebase/config";
import type { CartItem } from "@/lib/types/product";

function readCart(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeCart(items: CartItem[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  window.dispatchEvent(new Event("hnvp-cart-change"));
}

let cachedCart: CartItem[] = [];
const listeners = new Set<() => void>();

function getSnapshot(): CartItem[] {
  return cachedCart;
}

function getServerSnapshot(): CartItem[] {
  return [];
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function notify() {
  cachedCart = readCart();
  listeners.forEach((l) => l());
}

if (typeof window !== "undefined") {
  cachedCart = readCart();
  window.addEventListener("storage", (e) => {
    if (e.key === CART_STORAGE_KEY) notify();
  });
  window.addEventListener("hnvp-cart-change", notify);
}

/** Merge two carts by uniqueId, summing quantities. */
export function mergeCartItems(a: CartItem[], b: CartItem[]): CartItem[] {
  const map = new Map<string, CartItem>();
  const put = (item: CartItem) => {
    const key =
      item.uniqueId || `${item.productId}_${item.weight || "default"}`;
    const existing = map.get(key);
    if (existing) {
      map.set(key, {
        ...existing,
        ...item,
        uniqueId: key,
        quantity: existing.quantity + item.quantity,
      });
    } else {
      map.set(key, { ...item, uniqueId: key });
    }
  };
  a.forEach(put);
  b.forEach(put);
  return Array.from(map.values());
}

/** Replace local cart (used by cloud sync). */
export function replaceLocalCart(items: CartItem[]) {
  writeCart(items);
  notify();
}

export function useCart() {
  const cart = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const setCart = useCallback(
    (updater: CartItem[] | ((prev: CartItem[]) => CartItem[])) => {
      const next = typeof updater === "function" ? updater(readCart()) : updater;
      writeCart(next);
      notify();
    },
    []
  );

  const addItem = useCallback(
    (
      item: Omit<CartItem, "quantity" | "uniqueId"> & {
        quantity?: number;
        uniqueId?: string;
      }
    ) => {
      const uniqueId =
        item.uniqueId ?? `${item.productId}_${item.weight || "default"}`;
      setCart((prev) => {
        const existing = prev.find(
          (i) =>
            (i.uniqueId && i.uniqueId === uniqueId) ||
            (i.productId === item.productId &&
              (i.weight || "default") === (item.weight || "default"))
        );
        if (existing) {
          return prev.map((i) =>
            (i.uniqueId && i.uniqueId === uniqueId) ||
            (i.productId === item.productId &&
              (i.weight || "default") === (item.weight || "default"))
              ? { ...i, quantity: i.quantity + (item.quantity ?? 1) }
              : i
          );
        }
        return [...prev, { ...item, uniqueId, quantity: item.quantity ?? 1 }];
      });
    },
    [setCart]
  );

  const removeItem = useCallback(
    (productIdOrUniqueId: string) => {
      setCart((prev) =>
        prev.filter(
          (i) =>
            i.productId !== productIdOrUniqueId &&
            i.uniqueId !== productIdOrUniqueId
        )
      );
    },
    [setCart]
  );

  const updateQuantity = useCallback(
    (productIdOrUniqueId: string, quantity: number) => {
      if (quantity <= 0) {
        removeItem(productIdOrUniqueId);
        return;
      }
      setCart((prev) =>
        prev.map((i) =>
          i.productId === productIdOrUniqueId ||
          i.uniqueId === productIdOrUniqueId
            ? { ...i, quantity }
            : i
        )
      );
    },
    [setCart, removeItem]
  );

  const clearCart = useCallback(() => {
    setCart([]);
  }, [setCart]);

  const totalItems = cart.reduce((sum, i) => sum + i.quantity, 0);
  const totalPrice = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);

  return {
    cart,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
    totalItems,
    totalPrice,
  };
}
