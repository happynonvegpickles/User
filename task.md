# Migration Plan: Happy NonVeg Pickles → Next.js + TypeScript

**Source Repo:** https://github.com/happynonvegpickles/User  
**Target Stack:** Next.js (App Router) + TypeScript + React + Tailwind  
**Last Updated:** 2026-12-24 01:15 IST

---

## Status Tracker (for AI continuity)

| Phase | Name | Status | Notes |
|-------|------|--------|-------|
| 0 | Preparation | **COMPLETED** | Scaffold |
| 1 | Shared Foundation | **COMPLETED** | Icon, hooks, Navbar, Search, Skeleton |
| 2 | Home Page | **COMPLETED** | Hero, Top Selling, Combo, Categories, Promo |
| 3 | Shop Page | **COMPLETED** | `/shop` + filters + sort |
| 4 | Product Detail | **COMPLETED** | `/product/[id]` variants, cart, wishlist |
| 5 | Auth & Account | **COMPLETED** | Auth modal + `/account` |
| 6 | Polish & Optimization | **COMPLETED** | next/image, a11y Escape, product metadata |
| 7 | Commerce | **COMPLETED** | Checkout, orders, wishlist pages |
| 8 | Cloud cart + PWA | **COMPLETED** | Cart Firestore sync, web manifest |
| 9 | Repo layout | **COMPLETED** | Next.js at repo root; old HTML removed |
| 10 | Optional / Future | **NEXT** | Admin panel, online payments, full offline SW |

**How to continue in a new chat:**  
1. Read this `task.md`.  
2. App is at **repo root** (not `/next`).  
3. Phase 10: admin, payments, offline SW.  
4. Update this tracker after work and commit.

---

## Phase 9 ✅ COMPLETED – Flatten repo

### Changes
- Moved entire Next.js app from `next/` to **repository root**
- Removed legacy static files: `index.html`, `shop.html`, `view.html`, `navbar.html`, root `assets/`
- Icons/logo live under `public/`
- Updated README for root-based install & Vercel

### Local setup
```bash
cp .env.local.example .env.local
npm install
npm run dev
```

---

## Key Constants
- Cart key: `hnvp_cart`
- Brand: `#E61D26`
- Firebase: `happynonvegpickles-f2636`
- Auth: Firebase Auth email + Google
- User docs: `users/{uid}` (includes `cart`, `cartUpdatedAt`)
- Orders: `orders/{orderId}`
- Wishlist: `users/{uid}/wishlist/{productId}`
