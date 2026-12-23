"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/hooks/useAuth";
import { useAuthModal } from "@/components/auth/AuthModalContext";
import { useCart } from "@/lib/hooks/useCart";
import { useWishlist } from "@/lib/hooks/useWishlist";

export function AccountPageClient() {
  const { user, isAuthenticated, loading, signOut } = useAuth();
  const { openAuthModal } = useAuthModal();
  const { totalItems, totalPrice } = useCart();
  const { wishlist } = useWishlist();

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      // soft prompt — user can still see the page shell
    }
  }, [loading, isAuthenticated]);

  if (loading) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 animate-pulse space-y-4">
        <div className="h-8 w-48 bg-[var(--surface-light)] rounded" />
        <div className="h-24 bg-[var(--surface-light)] rounded-2xl" />
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center px-4 py-16 text-center">
        <div className="text-4xl mb-3">👤</div>
        <h1 className="text-2xl font-bold text-[#111] mb-2">My Account</h1>
        <p className="text-sm text-[var(--text-light)] max-w-sm mb-6">
          Sign in to view your profile, wishlist, and order history.
        </p>
        <button
          type="button"
          onClick={() => openAuthModal("login")}
          className="px-6 py-3 rounded-xl brand-gradient text-white font-semibold text-sm"
        >
          Login / Sign Up
        </button>
        <Link
          href="/shop"
          className="mt-4 text-sm font-medium text-[var(--brand-primary)] hover:underline"
        >
          Continue shopping →
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-[#f7f7f7] min-h-[60vh] pb-16">
      <div className="bg-white border-b border-[var(--border-subtle)]">
        <div className="max-w-[720px] mx-auto px-4 py-8">
          <nav className="text-sm text-[var(--text-light)] mb-2">
            <Link href="/" className="hover:text-[var(--brand-primary)]">
              Home
            </Link>
            <span className="mx-1.5">/</span>
            <span className="text-[var(--text-primary)] font-medium">
              Account
            </span>
          </nav>
          <h1 className="text-2xl font-bold text-[#111]">My Account</h1>
        </div>
      </div>

      <div className="max-w-[720px] mx-auto px-4 pt-8 space-y-5">
        {/* Profile card */}
        <div className="bg-white rounded-2xl border border-[var(--border-subtle)] p-6 shadow-light">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full brand-gradient text-white flex items-center justify-center text-xl font-bold">
              {(user.displayName || user.email || "U")
                .charAt(0)
                .toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="font-bold text-lg text-[#111] truncate">
                {user.displayName || "Member"}
              </p>
              <p className="text-sm text-[var(--text-light)] truncate">
                {user.email}
              </p>
            </div>
          </div>
        </div>

        {/* Quick stats */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white rounded-2xl border border-[var(--border-subtle)] p-5 text-center">
            <p className="text-2xl font-bold text-[var(--brand-primary)]">
              {totalItems}
            </p>
            <p className="text-xs text-[var(--text-light)] mt-1">Cart items</p>
            <p className="text-sm font-semibold mt-1">
              ₹{totalPrice.toLocaleString("en-IN")}
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-[var(--border-subtle)] p-5 text-center">
            <p className="text-2xl font-bold text-[var(--brand-primary)]">
              {wishlist.length}
            </p>
            <p className="text-xs text-[var(--text-light)] mt-1">Wishlist</p>
          </div>
        </div>

        {/* Links */}
        <div className="bg-white rounded-2xl border border-[var(--border-subtle)] overflow-hidden shadow-light">
          {[
            { href: "/shop", label: "Continue Shopping", icon: "🛒" },
            { href: "/checkout", label: "Checkout", icon: "🧾" },
            { href: "/orders", label: "My Orders", icon: "📦" },
            { href: "/wishlist", label: "Wishlist", icon: "♡" },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 px-5 py-4 border-b border-[var(--border-subtle)] last:border-0 text-sm font-medium hover:bg-[var(--surface-hover)] transition-colors"
            >
              <span className="text-lg w-7">{item.icon}</span>
              {item.label}
              <span className="ml-auto text-[var(--text-light)]">→</span>
            </Link>
          ))}
        </div>

        <button
          type="button"
          onClick={() => signOut()}
          className="w-full py-3.5 rounded-xl border border-[var(--border-subtle)] bg-white text-sm font-semibold text-[var(--brand-primary)] hover:bg-red-50 transition-colors"
        >
          Sign Out
        </button>
      </div>
    </div>
  );
}
