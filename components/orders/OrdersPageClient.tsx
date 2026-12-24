"use client";

import Link from "next/link";
import Image from "next/image";
import { useAuth } from "@/lib/hooks/useAuth";
import { useAuthModal } from "@/components/auth/AuthModalContext";
import { useOrders } from "@/lib/hooks/useOrders";
import type { OrderStatus } from "@/lib/types/order";

function formatPrice(n: number) {
  return `₹${n.toLocaleString("en-IN")}`;
}

function formatDate(ts: unknown): string {
  if (!ts) return "";
  // Firestore Timestamp
  const anyTs = ts as { toDate?: () => Date; seconds?: number };
  let d: Date | null = null;
  if (typeof anyTs.toDate === "function") d = anyTs.toDate();
  else if (typeof anyTs.seconds === "number")
    d = new Date(anyTs.seconds * 1000);
  if (!d || Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

const statusLabel: Record<OrderStatus, string> = {
  placed: "Placed",
  confirmed: "Confirmed",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

const statusCls: Record<OrderStatus, string> = {
  placed: "bg-amber-50 text-amber-800 border-amber-200",
  confirmed: "bg-blue-50 text-blue-800 border-blue-200",
  shipped: "bg-indigo-50 text-indigo-800 border-indigo-200",
  delivered: "bg-green-50 text-green-800 border-green-200",
  cancelled: "bg-red-50 text-red-700 border-red-200",
};

export function OrdersPageClient() {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const { openAuthModal } = useAuthModal();
  const { orders, loading, error } = useOrders();

  if (authLoading || (isAuthenticated && loading)) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 animate-pulse space-y-4">
        <div className="h-8 w-40 bg-[var(--surface-light)] rounded" />
        <div className="h-32 bg-[var(--surface-light)] rounded-2xl" />
        <div className="h-32 bg-[var(--surface-light)] rounded-2xl" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center px-4 py-16 text-center">
        <div className="text-4xl mb-3">📦</div>
        <h1 className="text-2xl font-bold mb-2">My Orders</h1>
        <p className="text-sm text-[var(--text-light)] max-w-sm mb-6">
          Sign in to view your order history.
        </p>
        <button
          type="button"
          onClick={() => openAuthModal("login")}
          className="px-6 py-3 rounded-xl brand-gradient text-white font-semibold text-sm"
        >
          Login / Sign Up
        </button>
      </div>
    );
  }

  return (
    <div className="bg-[#f7f7f7] min-h-[60vh] pb-16">
      <div className="bg-white border-b border-[var(--border-subtle)]">
        <div className="max-w-3xl mx-auto px-4 py-6">
          <nav className="text-sm text-[var(--text-light)] mb-1">
            <Link href="/" className="hover:text-[var(--brand-primary)]">
              Home
            </Link>
            <span className="mx-1.5">/</span>
            <Link href="/account" className="hover:text-[var(--brand-primary)]">
              Account
            </Link>
            <span className="mx-1.5">/</span>
            <span className="text-[var(--text-primary)] font-medium">Orders</span>
          </nav>
          <h1 className="text-2xl font-bold text-[#111]">My Orders</h1>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 pt-8 space-y-4">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3">
            {error}
            <p className="text-xs mt-1 opacity-80">
              If this mentions a missing index, create the Firestore composite
              index on orders: userId ASC, createdAt DESC.
            </p>
          </div>
        )}

        {!orders.length && !error ? (
          <div className="bg-white rounded-2xl border border-[var(--border-subtle)] p-10 text-center shadow-light">
            <p className="text-[var(--text-light)] mb-4">No orders yet.</p>
            <Link
              href="/shop"
              className="inline-flex px-5 py-2.5 rounded-xl brand-gradient text-white text-sm font-semibold"
            >
              Start shopping
            </Link>
          </div>
        ) : (
          orders.map((o) => (
            <article
              key={o.id}
              className="bg-white rounded-2xl border border-[var(--border-subtle)] p-5 shadow-light"
            >
              <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
                <div>
                  <p className="text-xs text-[var(--text-light)] font-mono">
                    #{o.id.slice(0, 8)}…
                  </p>
                  <p className="text-sm text-[var(--text-light)]">
                    {formatDate(o.createdAt)}
                  </p>
                </div>
                <span
                  className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${statusCls[o.status] || statusCls.placed}`}
                >
                  {statusLabel[o.status] || o.status}
                </span>
              </div>

              <ul className="space-y-2 mb-3">
                {(o.items || []).map((item, idx) => (
                  <li
                    key={item.uniqueId || `${item.productId}-${idx}`}
                    className="flex items-center gap-3 text-sm"
                  >
                    <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-[var(--surface-light)] shrink-0">
                      <Image
                        src={item.image || "https://placehold.co/64"}
                        alt={item.name}
                        fill
                        sizes="48px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium line-clamp-1">{item.name}</p>
                      {item.comboItems && (
                        <p className="text-xs text-[var(--text-light)]">
                          {item.comboItems.map((c) => c.name).join(", ")}
                        </p>
                      )}
                      <p className="text-xs text-[var(--text-light)]">
                        Qty {item.quantity}
                        {item.weight ? ` · ${item.weight}` : ""}
                      </p>
                    </div>
                    <span className="font-semibold shrink-0">
                      {formatPrice(item.price * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="flex justify-between items-center pt-3 border-t border-[var(--border-subtle)] text-sm">
                <span className="text-[var(--text-light)]">
                  COD · {o.address?.city || "—"}
                </span>
                <span className="font-bold text-[var(--brand-primary)]">
                  {formatPrice(o.total)}
                </span>
              </div>
            </article>
          ))
        )}
      </div>
    </div>
  );
}
