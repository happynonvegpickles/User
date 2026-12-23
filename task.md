# Migration Plan: Happy NonVeg Pickles → Next.js + TypeScript

**Source Repo:** https://github.com/happynonvegpickles/User  
**Target Stack:** Next.js (App Router) + TypeScript + React + Tailwind  
**Last Updated:** 2026-12-24 00:55 IST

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
| 8 | Optional / Future | **NEXT** | Cart sync to Firestore, admin, PWA, payments |

**How to continue in a new chat:**  
1. Read this `task.md`.  
2. Code lives in `next/`.  
3. Phase 8: cart cloud sync, admin, PWA, online payments.  
4. Update this tracker after work and commit.

---

## Phase 7 ✅ COMPLETED – Commerce

### Routes
- `/checkout` — shipping form, COD, writes `orders` collection
- `/orders` — user order history (Firestore listener)
- `/wishlist` — saved products with add-to-cart / remove

### Files
```
next/lib/types/order.ts
next/lib/hooks/useOrders.ts
next/components/checkout/CheckoutPageClient.tsx
next/components/orders/OrdersPageClient.tsx
next/components/wishlist/WishlistPageClient.tsx
next/app/checkout/page.tsx
next/app/orders/page.tsx
next/app/wishlist/page.tsx
next/components/layout/Navbar.tsx          # Checkout Now → /checkout
next/components/account/AccountPageClient.tsx
```

### Checklist
- [x] Checkout flow (address + COD + place order)
- [x] Orders page / history
- [x] Dedicated wishlist page
- [ ] Cart sync to Firestore (deferred → Phase 8)
- [ ] Admin / PWA (deferred)

### Notes
- Orders: `orders` collection, filtered by `userId`, ordered by `createdAt` desc.
  May need a Firestore composite index: `userId` ASC + `createdAt` DESC.
- Shipping: free above ₹999, else ₹49 (COD only).
- Security rules: ensure only authenticated users can create orders with their own `userId`.

---

## Key Constants
- Cart key: `hnvp_cart`
- Brand: `#E61D26`
- Firebase: `happynonvegpickles-f2636`
- Auth: Firebase Auth email + Google
- User docs: `users/{uid}`
- Orders: `orders/{orderId}`
- Wishlist: `users/{uid}/wishlist/{productId}`

## Local setup
```bash
cd next
cp .env.local.example .env.local
npm install
npm run dev
```
