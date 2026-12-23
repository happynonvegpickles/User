# Migration Plan: Happy NonVeg Pickles → Next.js + TypeScript

**Source Repo:** https://github.com/happynonvegpickles/User  
**Target Stack:** Next.js (App Router) + TypeScript + React + Tailwind  
**Date:** 2026-12-23  
**Last Updated:** 2026-12-23 23:05 IST

---

## Status Tracker (for AI continuity)

| Phase | Name | Status | Notes |
|-------|------|--------|-------|
| 0 | Preparation | **COMPLETED** | Next.js scaffold created under `/next` folder in this repo |
| 1 | Shared Foundation | Pending | Navbar, Icon, useCart, useAuth, layout |
| 2 | Home Page | Pending | Hero, Top Selling, Combos, Categories |
| 3 | Shop Page | Pending | Product grid + filters |
| 4 | Product Detail | Pending | `/product/[id]` |
| 5 | Auth & Account | Pending | Auth modal + profile |
| 6 | Polish & Optimization | Pending | Images, a11y, performance |
| 7 | Optional / Future | Pending | Checkout, orders, admin |

**How to continue in a new chat:**  
1. Read this `task.md`.  
2. The Next.js code lives in the `next/` directory of this repository.  
3. Pick up from the first unchecked item in the current phase.  
4. After completing work, update the Status Tracker and checkboxes, then commit.

---

## 1. Current Codebase Analysis

### File Structure
```
User/
├── assets/               # Original SVGs + logo
├── index.html / shop.html / view.html / navbar.html
├── task.md               # This plan
└── next/                 # ← NEW Next.js + TypeScript scaffold (Phase 0 done)
```

### Key Observations
- 4 monolithic HTML files with extreme duplication (navbar, CSS, Firebase config, cart logic)
- Firebase Auth + Firestore (`collectionGroup('products')`, `landing_page/master`)
- Cart in localStorage under key `hnvp_cart`
- Dual-icon SVG system, separate desktop/mobile nav trees
- Brand: #E61D26 / #c01820, fonts DM Sans + Cormorant + IBM Plex

---

## 2. Migration Goals
Eliminate duplication, full TypeScript, Next.js App Router, keep UX, secure Firebase via env, scalable structure.

---

## 3. Target Architecture (under `next/`)

```
next/
├── app/layout.tsx, page.tsx, globals.css
├── components/layout/  components/ui/
├── lib/firebase/  lib/types/  lib/hooks/  lib/utils/
├── public/assets/      # all original icons + logo
├── .env.local.example
├── package.json        # next, react, firebase, tailwind, typescript
└── README.md
```

---

## 4. Phased Task List

### Phase 0 – Preparation ✅ COMPLETED (2026-12-23)
- [x] Create Next.js project with TypeScript + Tailwind
- [x] Copy assets into public/assets
- [x] Firebase config via env vars
- [x] Core TypeScript interfaces (Product, CartItem, etc.)
- [x] Design tokens in globals.css
- [x] Fonts setup + basic README + continuity notes

### Phase 1 – Shared Foundation (NEXT TO DO)
- [ ] cd next && npm install
- [ ] components/ui/Icon.tsx (dual-icon system)
- [ ] Navbar (desktop + mobile drawer)
- [ ] CartPopup, ProfileDropdown, SearchBar, MobileDrawer
- [ ] useCart (key = hnvp_cart), useAuth, useWishlist
- [ ] Wire layout.tsx with Navbar + providers
- [ ] Skeleton loader

### Phase 2 – Home Page
- [ ] Hero Slider, Top Selling, Combo Offer, Category blocks, Promo popup

### Phase 3 – Shop Page
- [ ] /shop + ProductCard + filters + search

### Phase 4 – Product Detail
- [ ] /product/[id] + quantity + wishlist + generateMetadata

### Phase 5 – Auth & Account
- [ ] Auth Modal + account page + wishlist sync

### Phase 6 – Polish
- [ ] next/image, a11y, Lighthouse, clean secrets

### Phase 7 – Future
- [ ] Checkout, orders, admin, PWA

---

## 5. Data Model (already in next/lib/types/product.ts)

See Product, CartItem, BadgeConfig, UserProfile interfaces.

---

## 6. Immediate Next Actions (for next AI session)

1. `cd next && npm install`
2. Implement Icon component using public/assets/
3. Build shared Navbar + useCart
4. Update this Status Tracker and commit.

---

**Owner:** You + AI pair  
**Remaining effort after Phase 0:** ~8–12 focused days.
