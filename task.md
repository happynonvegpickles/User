# Migration Plan: Happy NonVeg Pickles → Next.js + TypeScript

**Source Repo:** https://github.com/happynonvegpickles/User  
**Target Stack:** Next.js (App Router) + TypeScript + React + Tailwind  
**Last Updated:** 2026-12-23 23:20 IST

---

## Status Tracker (for AI continuity)

| Phase | Name | Status | Notes |
|-------|------|--------|-------|
| 0 | Preparation | **COMPLETED** | Scaffold under `/next` |
| 1 | Shared Foundation | **COMPLETED** | Icon, hooks, Navbar, Search, Skeleton done |
| 2 | Home Page | **NEXT** | Hero, Top Selling, Combos, Categories |
| 3 | Shop Page | Pending | |
| 4 | Product Detail | Pending | |
| 5 | Auth & Account | Pending | |
| 6 | Polish & Optimization | Pending | |
| 7 | Optional / Future | Pending | |

**How to continue in a new chat:**  
1. Read this `task.md`.  
2. Code lives in `next/`.  
3. Start Phase 2 (Home page sections).  
4. Update this tracker after work and commit.

---

## Phase 0 ✅ COMPLETED
- Next.js + TS + Tailwind, assets, Firebase env, types, design tokens, fonts

## Phase 1 ✅ COMPLETED

### Files created / updated
```
next/components/ui/Icon.tsx          # dual-icon system
next/components/ui/Skeleton.tsx      # card / hero / text skeletons
next/components/layout/Navbar.tsx    # desktop + mobile drawer + cart + profile
next/components/layout/SearchBar.tsx # live product search dropdown
next/lib/hooks/useCart.ts            # localStorage hnvp_cart
next/lib/hooks/useAuth.ts            # Firebase Auth
next/lib/hooks/useWishlist.ts        # Firestore per-user wishlist
next/lib/hooks/useProducts.ts        # collectionGroup products + search
next/lib/utils/cn.ts
next/app/layout.tsx                  # includes <Navbar />
```

### Checklist
- [x] Icon dual system
- [x] useCart / useAuth / useWishlist / useProducts
- [x] Navbar (desktop + mobile)
- [x] Cart popup + profile dropdown
- [x] Live SearchBar
- [x] Skeleton components
- [x] Wired into layout

**Note:** Run `cd next && npm install` before `npm run dev` (firebase dependency).

---

## Phase 2 – Home Page (NEXT TO DO)

- [ ] Hero Slider (Client Component, autoplay, data from Firestore `landing_page/master`)
- [ ] Top Selling section
- [ ] Combo Offer section
- [ ] Category blocks
- [ ] Promo popup (optional)
- [ ] Loading skeletons while data loads
- [ ] Match original visual design as closely as possible

---

## Phase 3 – Shop Page
- [ ] `/shop` route + ProductCard + filters + search

## Phase 4 – Product Detail
- [ ] `/product/[id]` + quantity + wishlist + generateMetadata

## Phase 5 – Auth & Account
- [ ] Auth Modal + account page

## Phase 6 – Polish
- [ ] next/image tuning, a11y, Lighthouse

## Phase 7 – Future
- [ ] Checkout, orders, admin, PWA

---

## Key Constants
- Cart key: `hnvp_cart`
- Brand: `#E61D26`
- Firebase: `happynonvegpickles-f2636`
- Products: `collectionGroup('products')`
- Landing data: `landing_page/master` doc
