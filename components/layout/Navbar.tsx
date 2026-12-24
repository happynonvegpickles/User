"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Icon } from "@/components/ui/Icon";
import { useCart } from "@/lib/hooks/useCart";
import { useAuth } from "@/lib/hooks/useAuth";
import { useAuthModal } from "@/components/auth/AuthModalContext";
import { cn } from "@/lib/utils/cn";
import { SearchBar } from "@/components/layout/SearchBar";
import { collection, getDocs } from "firebase/firestore";
import { getClientDb } from "@/lib/firebase/client";

export function Navbar() {
  const { cart, totalItems, totalPrice, updateQuantity, removeItem } = useCart();
  const { user, isAuthenticated, signOut, loading: authLoading } = useAuth();
  const { openAuthModal } = useAuthModal();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [navCategories, setNavCategories] = useState<{ id: string; name: string }[]>([]);
  const [mobileCatsOpen, setMobileCatsOpen] = useState(false);
  const cartRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  // Load categories for nav dropdown
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const db = getClientDb();
        const snap = await getDocs(collection(db, "categories"));
        if (cancelled) return;
        const cats = snap.docs
          .map((d) => ({ id: d.id, ...(d.data() as { name?: string; enabled?: boolean; isavailable?: boolean }) }))
          .filter((c) => c.enabled !== false && c.isavailable !== false && c.name)
          .map((c) => ({ id: c.id, name: c.name as string }));
        setNavCategories(cats);
      } catch (err) {
        console.error("[Navbar] categories", err);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Close popups on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (cartRef.current && !cartRef.current.contains(e.target as Node)) {
        setCartOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  // Prevent body scroll when mobile drawer is open
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const formatPrice = (n: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(n);

  return (
    <>
      {/* Desktop Navbar */}
      <header className="hidden md:block fixed top-0 left-0 right-0 z-[1000] h-[80px] bg-white border-b border-[var(--border-subtle)] shadow-[var(--shadow-light)]">
        <div className="max-w-[1440px] mx-auto h-full flex items-center justify-between px-10">
          {/* Logo */}
          <Link href="/" className="shrink-0">
            <Image
              src="/assets/logo.png"
              alt="Happy NonVeg Pickles"
              width={140}
              height={52}
              className="h-[52px] w-auto object-contain"
              priority
            />
          </Link>

          {/* Nav links */}
          <nav className="flex items-center gap-8 mx-10">
            <Link
              href="/"
              className="text-[15px] font-semibold text-black hover:text-[var(--brand-primary)] transition-colors relative py-2"
            >
              Home
            </Link>
            <Link
              href="/shop"
              className="text-[15px] font-semibold text-black hover:text-[var(--brand-primary)] transition-colors relative py-2"
            >
              Shop
            </Link>
            <div className="relative group">
              <button className="text-[15px] font-semibold text-black hover:text-[var(--brand-primary)] transition-colors flex items-center gap-1 py-2">
                Categories
                <Icon name="chevron" size={14} className="ml-0.5" />
              </button>
              <div className="absolute top-full left-[-20px] bg-white border border-[var(--border-subtle)] rounded-xl py-3 min-w-[220px] shadow-[var(--shadow-premium)] opacity-0 invisible group-hover:opacity-100 group-hover:visible translate-y-2 group-hover:translate-y-0 transition-all z-[100]">
                <Link
                  href="/shop"
                  className="block px-6 py-3 text-sm font-medium text-black hover:bg-[var(--surface-hover)] hover:text-[var(--brand-primary)] hover:pl-7 transition-all"
                >
                  All Products
                </Link>
                {navCategories.map((c) => (
                  <Link
                    key={c.id}
                    href={`/shop?category=${encodeURIComponent(c.id)}`}
                    className="block px-6 py-3 text-sm font-medium text-black hover:bg-[var(--surface-hover)] hover:text-[var(--brand-primary)] hover:pl-7 transition-all"
                  >
                    {c.name}
                  </Link>
                ))}
              </div>
            </div>
          </nav>

          {/* Live Search */}
          <SearchBar className="flex-1 max-w-[400px]" />

          {/* Action icons */}
          <div className="flex items-center gap-5 ml-6">
            {/* Wishlist placeholder */}
            <Link
              href="/wishlist"
              className="relative w-10 h-10 rounded-[10px] bg-[var(--surface-light)] border border-[var(--border-subtle)] flex items-center justify-center hover:bg-[var(--surface-hover)] hover:border-[var(--brand-primary)] transition-all"
            >
              <Icon name="heart" size={20} />
            </Link>

            {/* Cart */}
            <div className="relative" ref={cartRef}>
              <button
                onClick={() => setCartOpen((v) => !v)}
                className="relative w-10 h-10 rounded-[10px] bg-[var(--surface-light)] border border-[var(--border-subtle)] flex items-center justify-center hover:bg-[var(--surface-hover)] hover:border-[var(--brand-primary)] transition-all"
              >
                <Icon name="cart" size={20} />
                {totalItems > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-[var(--brand-primary)] text-white text-[11px] font-bold flex items-center justify-center border-2 border-white">
                    {totalItems}
                  </span>
                )}
              </button>

              {/* Cart Popup */}
              {cartOpen && (
                <div className="absolute top-[calc(100%+10px)] right-0 w-[420px] max-h-[520px] bg-white border border-[var(--border-subtle)] rounded-2xl shadow-[var(--shadow-premium)] flex flex-col overflow-hidden z-[1000]">
                  <div className="p-5 border-b border-[var(--border-subtle)] bg-[var(--surface-light)]">
                    <h3 className="font-bold text-lg">Your Cart</h3>
                    <p className="text-sm text-[var(--text-light)]">
                      {totalItems} item{totalItems !== 1 ? "s" : ""}
                    </p>
                  </div>
                  <div className="flex-1 overflow-y-auto min-h-[200px] max-h-[280px]">
                    {cart.length === 0 ? (
                      <p className="text-center py-8 text-[var(--text-light)] text-sm">
                        Your cart is empty
                      </p>
                    ) : (
                      cart.map((item) => (
                        <div
                          key={item.uniqueId || item.productId}
                          className="flex items-center gap-4 p-4 border-b border-[var(--border-subtle)] relative hover:bg-[var(--surface-hover)]"
                        >
                          <Image
                            src={item.image || "/assets/logo.png"}
                            alt={item.name}
                            width={70}
                            height={70}
                            className="w-[70px] h-[70px] rounded-[10px] object-cover border border-[var(--border-subtle)]"
                            unoptimized
                          />
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-sm truncate">{item.name}</p>
                            {item.comboItems && (
                              <p className="text-xs text-[var(--text-light)] line-clamp-2 pr-6">
                                {item.comboItems.map((c) => c.name).join(", ")}
                              </p>
                            )}
                            <p className="font-bold text-[15px] text-[var(--brand-primary)]">
                              {formatPrice(item.price)}
                            </p>
                            <div className="flex items-center gap-2.5 mt-2.5">
                              <button
                                onClick={() =>
                                  updateQuantity(item.uniqueId || item.productId, item.quantity - 1)
                                }
                                className="w-7 h-7 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-light)] flex items-center justify-center text-sm hover:border-[var(--brand-primary)] hover:text-[var(--brand-primary)]"
                              >
                                −
                              </button>
                              <span className="font-semibold min-w-[24px] text-center text-sm">
                                {item.quantity}
                              </span>
                              <button
                                onClick={() =>
                                  updateQuantity(item.uniqueId || item.productId, item.quantity + 1)
                                }
                                className="w-7 h-7 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-light)] flex items-center justify-center text-sm hover:border-[var(--brand-primary)] hover:text-[var(--brand-primary)]"
                              >
                                +
                              </button>
                            </div>
                          </div>
                          <button
                            onClick={() => removeItem(item.uniqueId || item.productId)}
                            className="absolute top-4 right-4 w-6 h-6 rounded-md border border-[var(--border-subtle)] bg-[var(--surface-light)] flex items-center justify-center hover:bg-red-50 hover:border-red-200"
                          >
                            <Icon name="close" size={12} />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                  {cart.length > 0 && (
                    <div className="p-5 border-t border-[var(--border-subtle)] shadow-[0_-2px_10px_rgba(0,0,0,0.05)]">
                      <div className="flex justify-between items-center mb-5 pb-4 border-b border-[var(--border-subtle)]">
                        <span className="font-semibold text-base">Total</span>
                        <span className="font-bold text-[22px] text-[var(--brand-primary)]">
                          {formatPrice(totalPrice)}
                        </span>
                      </div>
                      <Link
                        href="/checkout"
                        onClick={() => setCartOpen(false)}
                        className="w-full py-3.5 brand-gradient text-white rounded-[10px] font-semibold text-[15px] flex items-center justify-center gap-2 hover:-translate-y-0.5 hover:shadow-[0_8px_20px_rgba(230,29,38,0.3)] transition-all"
                      >
                        <Icon name="cart" size={18} variant="white" active />
                        Checkout Now
                      </Link>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Profile */}
            <div className="relative" ref={profileRef}>
              <button
                onClick={() => setProfileOpen((v) => !v)}
                className="w-11 h-11 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-light)] flex items-center justify-center hover:border-[var(--brand-primary)] transition-all"
              >
                <Icon name="user" size={20} />
              </button>
              {profileOpen && (
                <div className="absolute top-[calc(100%+10px)] right-0 min-w-[280px] bg-white border border-[var(--border-subtle)] rounded-2xl p-5 shadow-[var(--shadow-premium)] z-[1000]">
                  {isAuthenticated && user ? (
                    <>
                      <div className="flex items-center gap-3 mb-5 pb-4 border-b border-[var(--border-subtle)]">
                        <div className="w-10 h-10 rounded-full bg-[var(--surface-light)] flex items-center justify-center">
                          <Icon name="user" size={20} />
                        </div>
                        <div>
                          <p className="font-bold text-base">
                            {user.displayName || "User"}
                          </p>
                          <p className="text-sm text-[var(--text-light)]">
                            {user.email}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-col gap-2">
                        <Link
                          href="/account"
                          className="flex items-center gap-3 px-4 py-3 rounded-[10px] text-sm font-medium hover:bg-[var(--surface-hover)] hover:text-[var(--brand-primary)] transition-all"
                        >
                          <Icon name="user" size={18} />
                          My Account
                        </Link>
                        <Link
                          href="/orders"
                          className="flex items-center gap-3 px-4 py-3 rounded-[10px] text-sm font-medium hover:bg-[var(--surface-hover)] hover:text-[var(--brand-primary)] transition-all"
                        >
                          <Icon name="orders" size={18} />
                          Orders
                        </Link>
                        <button
                          onClick={() => signOut()}
                          className="flex items-center gap-3 px-4 py-3 rounded-[10px] text-sm font-medium hover:bg-red-50 hover:text-[var(--brand-primary)] transition-all text-left"
                        >
                          <Icon name="logout" size={18} variant="danger" />
                          Logout
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="flex flex-col gap-2">
                      <p className="text-sm text-[var(--text-light)] mb-2">
                        Sign in to track orders & wishlist
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setProfileOpen(false);
                          openAuthModal("login");
                        }}
                        className="flex items-center justify-center gap-2 w-full py-3 brand-gradient text-white rounded-[10px] font-semibold text-sm"
                      >
                        <Icon name="login" size={18} variant="white" active />
                        Login / Sign Up
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Navbar */}
      <header className="md:hidden fixed top-0 left-0 right-0 z-[1000] h-[70px] bg-white border-b border-[var(--border-subtle)] shadow-[var(--shadow-light)] flex items-center justify-between px-4">
        <button
          onClick={() => setMobileOpen(true)}
          className="w-10 h-10 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-light)] flex items-center justify-center"
        >
          <Icon name="menu" size={20} />
        </button>

        <Link href="/" className="absolute left-1/2 -translate-x-1/2">
          <Image
            src="/assets/logo.png"
            alt="Happy NonVeg Pickles"
            width={120}
            height={50}
            className="h-[44px] w-auto max-w-[calc(100vw-232px)] object-contain"
            priority
          />
        </Link>

        <div className="flex items-center gap-2">
          <Link
            href="/wishlist"
            className="relative w-10 h-10 rounded-[10px] bg-[var(--surface-light)] border border-[var(--border-subtle)] flex items-center justify-center"
          >
            <Icon name="heart" size={20} />
          </Link>
          <button
            onClick={() => setCartOpen((v) => !v)}
            className="relative w-10 h-10 rounded-[10px] bg-[var(--surface-light)] border border-[var(--border-subtle)] flex items-center justify-center"
          >
            <Icon name="cart" size={20} />
            {totalItems > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-0.5 rounded-full bg-[var(--brand-primary)] text-white text-[10px] font-bold flex items-center justify-center border-2 border-white">
                {totalItems}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/30 backdrop-blur-sm z-[2000] md:hidden"
          onClick={() => setMobileOpen(false)}
        >
          <div
            className="absolute left-0 top-0 w-[320px] max-w-[90vw] h-full bg-white flex flex-col shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-[72px] min-h-[72px] border-b border-[var(--border-subtle)] flex items-center justify-between px-4">
              <Image
                src="/assets/logo.png"
                alt="Logo"
                width={110}
                height={42}
                className="h-[42px] w-auto object-contain"
              />
              <button
                onClick={() => setMobileOpen(false)}
                className="w-10 h-10 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-light)] flex items-center justify-center"
              >
                <Icon name="close" size={18} />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto p-4 flex flex-col gap-2">
              <Link
                href="/"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between h-[54px] px-4 rounded-xl text-base font-medium hover:bg-[var(--surface-hover)]"
              >
                <span className="flex items-center gap-3">
                  <Icon name="home" size={20} />
                  Home
                </span>
              </Link>
              <Link
                href="/shop"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between h-[54px] px-4 rounded-xl text-base font-medium hover:bg-[var(--surface-hover)]"
              >
                <span className="flex items-center gap-3">
                  <Icon name="category" size={20} />
                  Shop
                </span>
              </Link>
              <div>
                <button
                  type="button"
                  onClick={() => setMobileCatsOpen((v) => !v)}
                  className="w-full flex items-center justify-between h-[54px] px-4 rounded-xl text-base font-medium hover:bg-[var(--surface-hover)]"
                >
                  <span className="flex items-center gap-3">
                    <Icon name="category" size={20} />
                    Categories
                  </span>
                  <Icon name="chevron" size={16} className={mobileCatsOpen ? "rotate-90" : ""} />
                </button>
                {mobileCatsOpen && (
                  <div className="ml-5 pl-4 border-l-2 border-[var(--border-subtle)] mb-2">
                    {navCategories.map((c) => (
                      <Link
                        key={c.id}
                        href={`/shop?category=${encodeURIComponent(c.id)}`}
                        onClick={() => setMobileOpen(false)}
                        className="flex items-center h-11 px-4 text-[15px] text-[var(--text-secondary)] hover:text-[var(--brand-primary)] rounded-lg"
                      >
                        {c.name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
              <Link
                href="/orders"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between h-[54px] px-4 rounded-xl text-base font-medium hover:bg-[var(--surface-hover)]"
              >
                <span className="flex items-center gap-3">
                  <Icon name="orders" size={20} />
                  Orders
                </span>
              </Link>
              {isAuthenticated ? (
                <button
                  onClick={() => {
                    signOut();
                    setMobileOpen(false);
                  }}
                  className="flex items-center gap-3 h-[54px] px-4 rounded-xl text-base font-medium text-[var(--brand-primary)] hover:bg-red-50 text-left"
                >
                  <Icon name="logout" size={20} variant="danger" />
                  Logout
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    openAuthModal("login");
                  }}
                  className="flex items-center gap-3 h-[54px] px-4 rounded-xl text-base font-medium hover:bg-[var(--surface-hover)]"
                >
                  <Icon name="login" size={20} />
                  Login / Sign Up
                </button>
              )}
            </nav>
          </div>
        </div>
      )}

      {/* Spacer for fixed navbar */}
      <div className="h-[80px] hidden md:block" />
      <div className="h-[70px] md:hidden" />
    </>
  );
}
