# Migration Plan: Happy NonVeg Pickles → Next.js + TypeScript

**Source Repo:** https://github.com/happynonvegpickles/User  
**Target Stack:** Next.js (App Router) + TypeScript + React + Tailwind  
**Last Updated:** 2026-12-23 23:55 IST

---

## Status Tracker (for AI continuity)

| Phase | Name | Status | Notes |
|-------|------|--------|-------|
| 0 | Preparation | **COMPLETED** | Scaffold under `/next` |
| 1 | Shared Foundation | **COMPLETED** | Icon, hooks, Navbar, Search, Skeleton done |
| 2 | Home Page | **COMPLETED** | Hero, Top Selling, Combo, Categories, Promo |
| 3 | Shop Page | **COMPLETED** | `/shop` + filters + sort + mobile drawer |
| 4 | Product Detail | **NEXT** | `/product/[id]` + quantity + wishlist |
| 5 | Auth & Account | Pending | |
| 6 | Polish & Optimization | Pending | |
| 7 | Optional / Future | Pending | |

**How to continue in a new chat:**  
1. Read this `task.md`.  
2. Code lives in `next/`.  
3. Start Phase 4 (Product detail).  
4. Update this tracker after work and commit.

---

## Phase 0 ✅ COMPLETED
- Next.js + TS + Tailwind, assets, Firebase env, types, design tokens, fonts

## Phase 1 ✅ COMPLETED
- Icon, useCart / useAuth / useWishlist / useProducts, Navbar, SearchBar, Skeleton

## Phase 2 ✅ COMPLETED – Home Page
- useLanding, HeroSlider, ProductCard, Combo, Category circles/blocks, PromoPopup

## Phase 3 ✅ COMPLETED – Shop Page

### Files created / updated
```
next/lib/hooks/useShopCatalog.ts       # categories + products from Firestore
next/lib/types/landing.ts              # ProductVariant on CategoryProduct
next/components/shop/ShopFilters.tsx   # category / size / badge / price
next/components/shop/ShopPageClient.tsx
next/app/shop/page.tsx                 # Suspense + metadata
```

### Checklist
- [x] `/shop` route
- [x] Reuse `ProductCard`
- [x] Category / badge / size / price filters
- [x] Sort (featured, price, name)
- [x] Mobile filter drawer
- [x] `?category=` URL pre-select
- [x] Sectioned grid by category (when no single category filter)
- [x] Empty state + clear filters

**Note:** Run from `next/`: `npm install && npm run dev`. Or deploy `next/` on Vercel (Root Directory = `next`).

---

## Phase 4 – Product Detail (NEXT TO DO)
- [ ] `/product/[id]` route
- [ ] Quantity selector + variants
- [ ] Wishlist toggle
- [ ] generateMetadata
- [ ] Match view.html layout / cart popup flow

## Phase 5 – Auth & Account
- [ ] Auth Modal + account page
- [ ] Wire combo + shop Add to Cart into useCart fully

## Phase 6 – Polish
- [ ] next/image tuning, a11y, Lighthouse

## Phase 7 – Future
- [ ] Checkout, orders, admin, PWA

---

## Key Constants
- Cart key: `hnvp_cart`
- Brand: `#E61D26`
- Firebase: `happynonvegpickles-f2636`
- Products: `collectionGroup('products')` (search) + category-embedded maps (landing/shop)
- Landing data: `landing_page/master` doc
- Combos: `combos` collection (`isActive: true`)
