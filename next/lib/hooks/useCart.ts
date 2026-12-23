"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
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
  // Notify other hooks / tabs
  window.dispatchEvent(new Event("hnvp-cart-change"));
}

// Simple external store so multiple components stay in sync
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

// Initialize on client
if (typeof window !== "undefined") {
  cachedCart = readCart();
  window.addEventListener("storage", (e) => {
    if (e.key === CART_STORAGE_KEY) notify();
  });
  window.addEventListener("hnvp-cart-change", notify);
}

export function useCart() {
  const cart = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const setCart = useCallback((updater: CartItem[] | ((prev: CartItem[]) => CartItem[])) => {
    const next = typeof updater === "function" ? updater(readCart()) : updater;
    writeCart(next);
    notify();
  }, []);

  const addItem = useCallback(
    (item: Omit<CartItem, "quantity"> & { quantity?: number }) => {
      setCart((prev) => {
        const existing = prev.find((i) => i.productId === item.productId);
        if (existing) {
          return prev.map((i) =>
            i.productId === item.productId
              ? { ...i, quantity: i.quantity + (item.quantity ?? 1) }
              : i
          );
        }
        return [...prev, { ...item, quantity: item.quantity ?? 1 }];
      });
    },
    [setCart]
  );

  const removeItem = useCallback(
    (productId: string) => {
      setCart((prev) => prev.filter((i) => i.productId !== productId));
    },
    [setCart]
  );

  const updateQuantity = useCallback(
    (productId: string, quantity: number) => {
      if (quantity <= 0) {
        removeItem(productId);
        return;
      }
      setCart((prev) =>
        prev.map((i) => (i.productId === productId ? { ...i, quantity } : i))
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
