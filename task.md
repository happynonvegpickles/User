# Migration Plan: Happy NonVeg Pickles → Next.js + TypeScript

**Source Repo:** [https://github.com/happynonvegpickles/User](https://github.com/happynonvegpickles/User)
**Target Stack:** Next.js (App Router) + TypeScript + React + Tailwind
**Last Updated:** 2026-12-24 15:20 IST

---

## Status Tracker (for AI continuity)

| Phase | Name | Status | Notes |
| --- | --- | --- | --- |
| 0 | Preparation | **COMPLETED** | Scaffold |
| 1 | Shared Foundation | **COMPLETED** | Icon, hooks, Navbar, Search, Skeleton |
| 2 | Home Page | **COMPLETED** | Hero, Top Selling, Combo, Categories, Promo |
| 3 | Shop Page | **COMPLETED** | /shop + filters + sort |
| 4 | Product Detail | **COMPLETED** | /product/[id] variants, cart, wishlist |
| 5 | Auth & Account | **COMPLETED** | Auth modal + /account |
| 6 | Polish & Optimization | **COMPLETED** | next/image, a11y Escape, product metadata |
| 7 | Commerce | **COMPLETED** | Checkout, orders, wishlist pages |
| 8 | Cloud cart + PWA | **COMPLETED** | Cart Firestore sync, web manifest |
| 9 | Repo layout | **COMPLETED** | Next.js at repo root; old HTML removed |
| 10 | HTML feature parity | **COMPLETED** | Images hosts, hero desktop/mobile, combo cart, Quick Add modal, nav categories |
| 11 | Optional / Future | **NEXT** | Admin panel, online payments, full offline SW |

**How to continue in a new chat:**

1. Read this task.md .
2. App is at **repo root** (not /next ).
3. Phase 11: admin, payments, offline SW.
4. Update this tracker after work and commit.

---

## Phase 10 ✅ COMPLETED – HTML feature parity (2026-12-24)

### Changes
- **Images:** Added remotePatterns for `i.pinimg.com`, `**.r2.dev`, `raw.githubusercontent.com`, `images.unsplash.com`, `fastrr-boost-ui.pickrr.com`
- **Hero:** Supports `desktopImg` / `mobileImg` / `isActive` from Firestore (matches original HTML)
- **Combo:** "Add to Cart" now writes selected pickles into `useCart` (localStorage + cloud sync)
- **Quick Add modal:** Full sheet matching original – variants, qty, wishlist, Add to Cart, Buy Now, View Details
- **ProductCard / Home / Shop:** "Add to Cart" opens Quick Add instead of navigating away
- **Navbar categories:** Loaded from Firestore `categories` collection (desktop dropdown + mobile accordion)

### Key Constants
- Cart key: hnvp_cart
- Brand: #E61D26
- Firebase: happynonvegpickles-f2636
- Auth: Firebase Auth email + Google
- User docs: users/{uid} (includes cart , cartUpdatedAt )
- Orders: orders/{orderId}
- Wishlist: users/{uid}/wishlist/{productId}
