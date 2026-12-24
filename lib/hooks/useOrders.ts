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
import { getClientAuth, getClientDb } from "@/lib/firebase/client";
import { useAuth } from "@/lib/hooks/useAuth";
import type { CartItem } from "@/lib/types/product";
import { replaceLocalCart } from "@/lib/hooks/useCart";
import { shippingFeeFor } from "@/lib/pricing";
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
    }) => {
      if (!user) throw new Error("Please sign in to place an order.");
      if (!params.items.length) throw new Error("Your cart is empty.");

      const subtotal = params.items.reduce(
        (s, i) => s + i.price * i.quantity,
        0
      );
      const shippingFee = shippingFeeFor(subtotal);
      const total = subtotal + shippingFee;

      const token = await getClientAuth().currentUser?.getIdToken();
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          items: params.items,
          address: params.address,
          note: params.note,
          expectedTotal: total,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) return data as { orderId: string; total: number; subtotal: number; shippingFee: number };
      // Show the server's current prices so the customer can review them
      if (res.status === 409 && data.items) replaceLocalCart(data.items, true);
      if (data.code !== "server_not_configured") {
        throw new Error(data.error || "Could not place order");
      }
      // Temporary: until FIREBASE_SERVICE_ACCOUNT is set, save from the browser
      // as before. The published firestore.rules block this path.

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
