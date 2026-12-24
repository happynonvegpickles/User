"use client";

import { useCallback, useEffect, useState } from "react";
import {
  collection,
  addDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  serverTimestamp,
  limit,
} from "firebase/firestore";
import { getClientDb } from "@/lib/firebase/client";
import { useAuth } from "@/lib/hooks/useAuth";
import type { CartItem } from "@/lib/types/product";
import type { OrderDoc, ShippingAddress } from "@/lib/types/order";

export function useOrders() {
  const { user, isAuthenticated } = useAuth();
  const [orders, setOrders] = useState<OrderDoc[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated || !user) {
      setOrders([]);
      return;
    }

    setLoading(true);
    setError(null);
    const db = getClientDb();
    // Prefer ordered query; fall back if composite index missing
    const q = query(
      collection(db, "orders"),
      where("userId", "==", user.uid),
      orderBy("createdAt", "desc"),
      limit(50)
    );

    const unsub = onSnapshot(
      q,
      (snap) => {
        const list: OrderDoc[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            userId: data.userId,
            items: data.items ?? [],
            subtotal: data.subtotal ?? 0,
            shippingFee: data.shippingFee ?? 0,
            total: data.total ?? 0,
            address: data.address,
            status: data.status ?? "placed",
            paymentMethod: data.paymentMethod ?? "cod",
            note: data.note,
            createdAt: data.createdAt,
            updatedAt: data.updatedAt,
          } as OrderDoc;
        });
        setOrders(list);
        setLoading(false);
      },
      (err) => {
        console.error("[useOrders]", err);
        setError(err.message);
        setLoading(false);
      }
    );

    return () => unsub();
  }, [isAuthenticated, user]);

  const placeOrder = useCallback(
    async (params: {
      items: CartItem[];
      address: ShippingAddress;
      note?: string;
      shippingFee?: number;
    }) => {
      if (!user) throw new Error("Please sign in to place an order.");
      if (!params.items.length) throw new Error("Your cart is empty.");

      const subtotal = params.items.reduce(
        (s, i) => s + i.price * i.quantity,
        0
      );
      const shippingFee = params.shippingFee ?? (subtotal >= 999 ? 0 : 49);
      const total = subtotal + shippingFee;

      const db = getClientDb();
      const ref = await addDoc(collection(db, "orders"), {
        userId: user.uid,
        userEmail: user.email || "",
        userName: user.displayName || params.address.fullName,
        items: params.items.map((i) => ({
          productId: i.productId,
          name: i.name,
          price: i.price,
          image: i.image || "",
          quantity: i.quantity,
          weight: i.weight || "",
          ...(i.comboItems ? { comboItems: i.comboItems } : {}),
          uniqueId: i.uniqueId || `${i.productId}_${i.weight || "default"}`,
        })),
        subtotal,
        shippingFee,
        total,
        address: params.address,
        status: "placed",
        paymentMethod: "cod",
        note: params.note || "",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      return { orderId: ref.id, total, subtotal, shippingFee };
    },
    [user]
  );

  return { orders, loading, error, placeOrder };
}
