# Migration Plan: Happy NonVeg Pickles → Next.js + TypeScript

**Source Repo:** https://github.com/happynonvegpickles/User  
**Target Stack:** Next.js (App Router) + TypeScript + React + Tailwind  
**Last Updated:** 2026-12-24 01:05 IST

---

## Status Tracker (for AI continuity)

| Phase | Name | Status | Notes |
|-------|------|--------|-------|
| 0 | Preparation | **COMPLETED** | Scaffold under `/next` |
| 1 | Shared Foundation | **COMPLETED** | Icon, hooks, Navbar, Search, Skeleton |
| 2 | Home Page | **COMPLETED** | Hero, Top Selling, Combo, Categories, Promo |
| 3 | Shop Page | **COMPLETED** | `/shop` + filters + sort |
| 4 | Product Detail | **COMPLETED** | `/product/[id]` variants, cart, wishlist |
| 5 | Auth & Account | **COMPLETED** | Auth modal + `/account` |
| 6 | Polish & Optimization | **COMPLETED** | next/image, a11y Escape, product metadata |
| 7 | Commerce | **COMPLETED** | Checkout, orders, wishlist pages |
| 8 | Cloud cart + PWA | **COMPLETED** | Cart Firestore sync, web manifest |
| 9 | Optional / Future | **NEXT** | Admin panel, online payments, service worker caching |

**How to continue in a new chat:**  
1. Read this `task.md`.  
2. Code lives in `next/`.  
3. Phase 9: admin, Razorpay/Stripe, full offline SW.  
4. Update this tracker after work and commit.

---

## Phase 8 ✅ COMPLETED – Cloud cart + PWA shell

### Cart sync
- `CartCloudSync` in `AppProviders`
- On login: merge `users/{uid}.cart` with localStorage (`hnvp_cart`), write both
- On cart change (debounced 600ms): persist to Firestore
- Guests stay local-only

### PWA shell
- `public/manifest.webmanifest` (standalone, theme `#E61D26`)
- Layout: `manifest`, `themeColor`, Apple web app meta, icons

### Files
```
next/lib/hooks/useCart.ts                    # mergeCartItems, replaceLocalCart
next/components/providers/CartCloudSync.tsx
next/components/providers/AppProviders.tsx
next/public/manifest.webmanifest
next/public/logo.png
next/app/layout.tsx                          # PWA metadata + viewport
```

### Checklist
- [x] Cart sync to Firestore
- [x] PWA manifest / installable shell
- [ ] Full service worker / offline cache (optional later)
- [ ] Admin panel (deferred)
- [ ] Online payments (deferred; COD remains)

### Security notes
- Rules: allow users to read/write only `users/{uid}` including `cart` field.
- Orders still need rules from Phase 7.

---

## Key Constants
- Cart key: `hnvp_cart`
- Brand: `#E61D26`
- Firebase: `happynonvegpickles-f2636`
- Auth: Firebase Auth email + Google
- User docs: `users/{uid}` (fields include `cart`, `cartUpdatedAt`)
- Orders: `orders/{orderId}`
- Wishlist: `users/{uid}/wishlist/{productId}`

## Local setup
```bash
cd next
cp .env.local.example .env.local
npm install
npm run dev
```
