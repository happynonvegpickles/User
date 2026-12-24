"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCart } from "@/lib/hooks/useCart";
import { useAuth } from "@/lib/hooks/useAuth";
import { useAuthModal } from "@/components/auth/AuthModalContext";
import { useOrders } from "@/lib/hooks/useOrders";
import { shippingFeeFor } from "@/lib/pricing";
import type { ShippingAddress } from "@/lib/types/order";

const emptyAddress: ShippingAddress = {
  fullName: "",
  phone: "",
  email: "",
  line1: "",
  line2: "",
  city: "",
  state: "",
  pincode: "",
};

function formatPrice(n: number) {
  return `₹${n.toLocaleString("en-IN")}`;
}

export function CheckoutPageClient() {
  const router = useRouter();
  const { cart, totalPrice, clearCart } = useCart();
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const { openAuthModal } = useAuthModal();
  const { placeOrder } = useOrders();

  const [address, setAddress] = useState<ShippingAddress>({
    ...emptyAddress,
    fullName: user?.displayName || "",
    email: user?.email || "",
  });
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [doneId, setDoneId] = useState<string | null>(null);

  const shippingFee = shippingFeeFor(totalPrice);
  const grandTotal = totalPrice + shippingFee;

  const setField = (key: keyof ShippingAddress, value: string) => {
    setAddress((a) => ({ ...a, [key]: value }));
  };

  const validate = (): string | null => {
    if (!address.fullName.trim()) return "Please enter your full name.";
    if (!/^\d{10}$/.test(address.phone.trim()))
      return "Enter a valid 10-digit phone number.";
    if (!address.line1.trim()) return "Please enter your address.";
    if (!address.city.trim()) return "Please enter your city.";
    if (!address.state.trim()) return "Please enter your state.";
    if (!/^\d{6}$/.test(address.pincode.trim()))
      return "Enter a valid 6-digit pincode.";
    return null;
  };

  const handlePlace = async () => {
    setError(null);
    if (!isAuthenticated) {
      openAuthModal("login");
      return;
    }
    if (!cart.length) {
      setError("Your cart is empty.");
      return;
    }
    const v = validate();
    if (v) {
      setError(v);
      return;
    }
    setBusy(true);
    try {
      const result = await placeOrder({
        items: cart,
        address: {
          ...address,
          fullName: address.fullName.trim(),
          phone: address.phone.trim(),
          email: address.email?.trim() || user?.email || "",
          line1: address.line1.trim(),
          line2: address.line2?.trim() || "",
          city: address.city.trim(),
          state: address.state.trim(),
          pincode: address.pincode.trim(),
        },
        note: note.trim() || undefined,
      });
      clearCart();
      setDoneId(result.orderId);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not place order");
    } finally {
      setBusy(false);
    }
  };

  if (authLoading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 animate-pulse space-y-4">
        <div className="h-8 w-40 bg-[var(--surface-light)] rounded" />
        <div className="h-48 bg-[var(--surface-light)] rounded-2xl" />
      </div>
    );
  }

  if (doneId) {
    return (
      <div className="min-h-[55vh] flex flex-col items-center justify-center px-4 py-16 text-center">
        <div className="w-16 h-16 rounded-full bg-green-100 text-green-700 flex items-center justify-center text-3xl mb-4">
          ✓
        </div>
        <h1 className="text-2xl font-bold text-[#111] mb-2">Order placed!</h1>
        <p className="text-sm text-[var(--text-light)] max-w-md mb-2">
          Thank you. We will confirm your order shortly. Pay on delivery (COD).
        </p>
        <p className="text-xs text-[var(--text-light)] mb-6 font-mono">
          Order ID: {doneId}
        </p>
        <div className="flex flex-wrap gap-3 justify-center">
          <Link
            href="/orders"
            className="px-6 py-3 rounded-xl brand-gradient text-white font-semibold text-sm"
          >
            View orders
          </Link>
          <Link
            href="/shop"
            className="px-6 py-3 rounded-xl border border-[var(--border-subtle)] font-semibold text-sm hover:bg-[var(--surface-light)]"
          >
            Continue shopping
          </Link>
        </div>
      </div>
    );
  }

  if (!cart.length) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center px-4 py-16 text-center">
        <div className="text-4xl mb-3">🛒</div>
        <h1 className="text-2xl font-bold mb-2">Cart is empty</h1>
        <p className="text-sm text-[var(--text-light)] mb-6">
          Add some pickles before checking out.
        </p>
        <Link
          href="/shop"
          className="px-6 py-3 rounded-xl brand-gradient text-white font-semibold text-sm"
        >
          Browse shop
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-[#f7f7f7] min-h-[60vh] pb-16">
      <div className="bg-white border-b border-[var(--border-subtle)]">
        <div className="max-w-5xl mx-auto px-4 py-6">
          <nav className="text-sm text-[var(--text-light)] mb-1">
            <Link href="/" className="hover:text-[var(--brand-primary)]">
              Home
            </Link>
            <span className="mx-1.5">/</span>
            <span className="text-[var(--text-primary)] font-medium">
              Checkout
            </span>
          </nav>
          <h1 className="text-2xl font-bold text-[#111]">Checkout</h1>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 pt-8 grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Address form */}
        <div className="lg:col-span-3 space-y-4">
          {!isAuthenticated && (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-sm">
              Please{" "}
              <button
                type="button"
                onClick={() => openAuthModal("login")}
                className="font-semibold text-[var(--brand-primary)] underline"
              >
                sign in
              </button>{" "}
              to place your order.
            </div>
          )}

          <div className="bg-white rounded-2xl border border-[var(--border-subtle)] p-5 sm:p-6 shadow-light space-y-4">
            <h2 className="font-bold text-lg">Shipping address</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block sm:col-span-2">
                <span className="text-xs font-medium text-[var(--text-light)]">
                  Full name *
                </span>
                <input
                  value={address.fullName}
                  onChange={(e) => setField("fullName", e.target.value)}
                  className="mt-1 w-full px-4 py-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-light)] text-sm outline-none focus:border-[var(--brand-primary)] focus:bg-white"
                  autoComplete="name"
                />
              </label>
              <label className="block">
                <span className="text-xs font-medium text-[var(--text-light)]">
                  Phone *
                </span>
                <input
                  value={address.phone}
                  onChange={(e) =>
                    setField("phone", e.target.value.replace(/\D/g, "").slice(0, 10))
                  }
                  className="mt-1 w-full px-4 py-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-light)] text-sm outline-none focus:border-[var(--brand-primary)] focus:bg-white"
                  inputMode="numeric"
                  autoComplete="tel"
                  placeholder="10-digit mobile"
                />
              </label>
              <label className="block">
                <span className="text-xs font-medium text-[var(--text-light)]">
                  Email
                </span>
                <input
                  value={address.email}
                  onChange={(e) => setField("email", e.target.value)}
                  className="mt-1 w-full px-4 py-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-light)] text-sm outline-none focus:border-[var(--brand-primary)] focus:bg-white"
                  type="email"
                  autoComplete="email"
                />
              </label>
              <label className="block sm:col-span-2">
                <span className="text-xs font-medium text-[var(--text-light)]">
                  Address line 1 *
                </span>
                <input
                  value={address.line1}
                  onChange={(e) => setField("line1", e.target.value)}
                  className="mt-1 w-full px-4 py-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-light)] text-sm outline-none focus:border-[var(--brand-primary)] focus:bg-white"
                  autoComplete="address-line1"
                />
              </label>
              <label className="block sm:col-span-2">
                <span className="text-xs font-medium text-[var(--text-light)]">
                  Address line 2
                </span>
                <input
                  value={address.line2}
                  onChange={(e) => setField("line2", e.target.value)}
                  className="mt-1 w-full px-4 py-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-light)] text-sm outline-none focus:border-[var(--brand-primary)] focus:bg-white"
                  autoComplete="address-line2"
                />
              </label>
              <label className="block">
                <span className="text-xs font-medium text-[var(--text-light)]">
                  City *
                </span>
                <input
                  value={address.city}
                  onChange={(e) => setField("city", e.target.value)}
                  className="mt-1 w-full px-4 py-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-light)] text-sm outline-none focus:border-[var(--brand-primary)] focus:bg-white"
                  autoComplete="address-level2"
                />
              </label>
              <label className="block">
                <span className="text-xs font-medium text-[var(--text-light)]">
                  State *
                </span>
                <input
                  value={address.state}
                  onChange={(e) => setField("state", e.target.value)}
                  className="mt-1 w-full px-4 py-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-light)] text-sm outline-none focus:border-[var(--brand-primary)] focus:bg-white"
                  autoComplete="address-level1"
                />
              </label>
              <label className="block">
                <span className="text-xs font-medium text-[var(--text-light)]">
                  Pincode *
                </span>
                <input
                  value={address.pincode}
                  onChange={(e) =>
                    setField(
                      "pincode",
                      e.target.value.replace(/\D/g, "").slice(0, 6)
                    )
                  }
                  className="mt-1 w-full px-4 py-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-light)] text-sm outline-none focus:border-[var(--brand-primary)] focus:bg-white"
                  inputMode="numeric"
                  autoComplete="postal-code"
                />
              </label>
            </div>

            <label className="block">
              <span className="text-xs font-medium text-[var(--text-light)]">
                Order note (optional)
              </span>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={2}
                className="mt-1 w-full px-4 py-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-light)] text-sm outline-none focus:border-[var(--brand-primary)] focus:bg-white resize-none"
                placeholder="Delivery instructions, etc."
              />
            </label>

            <div className="rounded-xl bg-[var(--surface-light)] px-4 py-3 text-sm">
              <span className="font-semibold">Payment:</span> Cash on Delivery
              (COD)
            </div>
          </div>
        </div>

        {/* Summary */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl border border-[var(--border-subtle)] p-5 shadow-light sticky top-24">
            <h2 className="font-bold text-lg mb-4">Order summary</h2>
            <ul className="space-y-3 max-h-64 overflow-y-auto mb-4">
              {cart.map((item) => (
                <li
                  key={item.uniqueId || item.productId}
                  className="flex gap-3 text-sm"
                >
                  <div className="relative w-14 h-14 rounded-lg overflow-hidden bg-[var(--surface-light)] shrink-0">
                    <Image
                      src={item.image || "https://placehold.co/80"}
                      alt={item.name}
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium line-clamp-2">{item.name}</p>
                    {item.comboItems && (
                      <p className="text-xs text-[var(--text-light)]">
                        {item.comboItems.map((c) => c.name).join(", ")}
                      </p>
                    )}
                    <p className="text-[var(--text-light)] text-xs">
                      {item.weight ? `${item.weight} · ` : ""}Qty {item.quantity}
                    </p>
                    <p className="font-semibold text-[var(--brand-primary)]">
                      {formatPrice(item.price * item.quantity)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="space-y-2 text-sm border-t border-[var(--border-subtle)] pt-4">
              <div className="flex justify-between">
                <span className="text-[var(--text-light)]">Subtotal</span>
                <span className="font-medium">{formatPrice(totalPrice)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-light)]">Shipping</span>
                <span className="font-medium">
                  {shippingFee === 0 ? "Free" : formatPrice(shippingFee)}
                </span>
              </div>
              {totalPrice < 999 && totalPrice > 0 && (
                <p className="text-xs text-[var(--text-light)]">
                  Free shipping on orders ₹999+
                </p>
              )}
              <div className="flex justify-between text-base font-bold pt-2 border-t border-[var(--border-subtle)]">
                <span>Total</span>
                <span className="text-[var(--brand-primary)]">
                  {formatPrice(grandTotal)}
                </span>
              </div>
            </div>

            {error && (
              <p className="mt-3 text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">
                {error}
              </p>
            )}

            <button
              type="button"
              disabled={busy}
              onClick={handlePlace}
              className="mt-4 w-full py-3.5 rounded-xl brand-gradient text-white font-semibold text-sm disabled:opacity-60 hover:opacity-95 transition-opacity"
            >
              {busy ? "Placing order…" : "Place order (COD)"}
            </button>
            <button
              type="button"
              onClick={() => router.push("/shop")}
              className="mt-2 w-full py-2.5 text-sm text-[var(--text-light)] hover:text-[var(--brand-primary)]"
            >
              ← Back to shop
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
