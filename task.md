# Migration Plan: Happy NonVeg Pickles → Next.js + TypeScript

**Source Repo:** https://github.com/happynonvegpickles/User  
**Target Stack:** Next.js (App Router) + TypeScript + React + Tailwind  
**Last Updated:** 2026-12-23 23:45 IST

---

## Status Tracker (for AI continuity)

| Phase | Name | Status | Notes |
|-------|------|--------|-------|
| 0 | Preparation | **COMPLETED** | Scaffold under `/next` |
| 1 | Shared Foundation | **COMPLETED** | Icon, hooks, Navbar, Search, Skeleton done |
| 2 | Home Page | **COMPLETED** | Hero, Top Selling, Combo, Categories, Promo |
| 3 | Shop Page | **NEXT** | `/shop` + ProductCard + filters |
| 4 | Product Detail | Pending | |
| 5 | Auth & Account | Pending | |
| 6 | Polish & Optimization | Pending | |
| 7 | Optional / Future | Pending | |

**How to continue in a new chat:**  
1. Read this `task.md`.  
2. Code lives in `next/`.  
3. Start Phase 3 (Shop page).  
4. Update this tracker after work and commit.

---

## Phase 0 ✅ COMPLETED
- Next.js + TS + Tailwind, assets, Firebase env, types, design tokens, fonts

## Phase 1 ✅ COMPLETED

### Files created / updated
```
next/components/ui/Icon.tsx
next/components/ui/Skeleton.tsx
next/components/layout/Navbar.tsx
next/components/layout/SearchBar.tsx
next/lib/hooks/useCart.ts
next/lib/hooks/useAuth.ts
next/lib/hooks/useWishlist.ts
next/lib/hooks/useProducts.ts
next/lib/utils/cn.ts
next/app/layout.tsx
```

### Checklist
- [x] Icon dual system
- [x] useCart / useAuth / useWishlist / useProducts
- [x] Navbar (desktop + mobile)
- [x] Cart popup + profile dropdown
- [x] Live SearchBar
- [x] Skeleton components
- [x] Wired into layout

---

## Phase 2 ✅ COMPLETED – Home Page

### Files created / updated
```
next/lib/types/landing.ts              # HeroSlide, LandingMaster, CategoryDoc, ComboDoc…
next/lib/constants/badges.ts           # BADGES array matching original
next/lib/hooks/useLanding.ts           # loads landing_page/master + categories + combos
next/components/product/ProductCard.tsx
next/components/home/HeroSlider.tsx    # autoplay, arrows, dots
next/components/home/ComboSection.tsx  # select 4 pickles, progress ring
next/components/home/CategoryCircles.tsx
next/components/home/CategoryBlocks.tsx
next/components/home/PromoPopup.tsx
next/components/home/HomePageClient.tsx
next/app/page.tsx                      # renders HomePageClient
next/next.config.ts                    # remote image patterns
```

### Checklist
- [x] Hero Slider (Client Component, autoplay, data from Firestore `landing_page/master`)
- [x] Top Selling section (`config.bestPickles`)
- [x] Combo Offer section (active combo from `combos` collection)
- [x] Category circles + per-category product grids
- [x] Promo popup (optional, frequency-aware)
- [x] Loading skeletons while data loads
- [x] Visual design aligned with original (rounded hero, brand red, combo premium card)

**Note:** Run `cd next && npm install` then `npm run dev`. Copy `.env.local.example` → `.env.local` if needed.

---

## Phase 3 – Shop Page (NEXT TO DO)
- [ ] `/shop` route
- [ ] Reuse `ProductCard`
- [ ] Category / badge filters + search
- [ ] Pagination or infinite scroll
- [ ] Match shop.html layout

## Phase 4 – Product Detail
- [ ] `/product/[id]` + quantity + wishlist + generateMetadata

## Phase 5 – Auth & Account
- [ ] Auth Modal + account page
- [ ] Wire combo “Add to Cart” into useCart

## Phase 6 – Polish
- [ ] next/image tuning, a11y, Lighthouse

## Phase 7 – Future
- [ ] Checkout, orders, admin, PWA

---

## Key Constants
- Cart key: `hnvp_cart`
- Brand: `#E61D26`
- Firebase: `happynonvegpickles-f2636`
- Products: `collectionGroup('products')` (search) + category-embedded maps (landing)
- Landing data: `landing_page/master` doc
- Combos: `combos` collection (`isActive: true`)
