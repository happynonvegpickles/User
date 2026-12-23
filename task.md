# Migration Plan: Happy NonVeg Pickles → Next.js + TypeScript

**Source Repo:** https://github.com/happynonvegpickles/User  
**Target Stack:** Next.js (App Router) + TypeScript + React + Tailwind  
**Last Updated:** 2026-12-24 00:05 IST

---

## Status Tracker (for AI continuity)

| Phase | Name | Status | Notes |
|-------|------|--------|-------|
| 0 | Preparation | **COMPLETED** | Scaffold under `/next` |
| 1 | Shared Foundation | **COMPLETED** | Icon, hooks, Navbar, Search, Skeleton |
| 2 | Home Page | **COMPLETED** | Hero, Top Selling, Combo, Categories, Promo |
| 3 | Shop Page | **COMPLETED** | `/shop` + filters + sort + mobile drawer |
| 4 | Product Detail | **COMPLETED** | `/product/[id]` variants, qty, wishlist, cart |
| 5 | Auth & Account | **NEXT** | Auth modal + account page |
| 6 | Polish & Optimization | Pending | |
| 7 | Optional / Future | Pending | |

**How to continue in a new chat:**  
1. Read this `task.md`.  
2. Code lives in `next/`.  
3. Start Phase 5 (Auth & Account).  
4. Update this tracker after work and commit.

---

## Phase 0–3 ✅ COMPLETED
See prior commits. Home, Shop, shared foundation done.

## Phase 4 ✅ COMPLETED – Product Detail

### Files created / updated
```
next/lib/types/product.ts              # ProductDoc, CartItem.weight/uniqueId
next/lib/hooks/useCart.ts              # match cart lines by weight/uniqueId
next/lib/hooks/useProduct.ts           # products/{id} + category name
next/components/product/ProductDetailClient.tsx
next/app/product/[id]/page.tsx         # generateMetadata + client UI
```

### Checklist
- [x] `/product/[id]` route
- [x] Image gallery (thumbs + swipe controls)
- [x] Variant / size selector with MRP discount
- [x] Quantity selector
- [x] Add to Cart + Buy Now (useCart with weight)
- [x] Wishlist toggle (auth-gated)
- [x] Description expand + shipping accordion
- [x] Breadcrumbs, badges, feature strip
- [x] generateMetadata (basic; richer OG later with server fetch)

---

## Phase 5 – Auth & Account (NEXT TO DO)
- [ ] Auth modal (login / signup) matching original
- [ ] Account page
- [ ] Wire Firebase Auth into Navbar fully if gaps remain
- [ ] Optional: cart sync to Firestore for logged-in users

## Phase 6 – Polish
- [ ] next/image, a11y, Lighthouse, richer product metadata

## Phase 7 – Future
- [ ] Checkout, orders, admin, PWA

---

## Key Constants
- Cart key: `hnvp_cart`
- Brand: `#E61D26`
- Firebase: `happynonvegpickles-f2636`
- Product docs: `products/{id}`
- Categories: `categories/{id}` with embedded `products` map
- Landing: `landing_page/master`
