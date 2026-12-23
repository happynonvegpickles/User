# Migration Plan: Happy NonVeg Pickles → Next.js + TypeScript

**Source Repo:** https://github.com/happynonvegpickles/User  
**Target Stack:** Next.js (App Router) + TypeScript + React + Tailwind  
**Date:** 2026-12-23  
**Last Updated:** 2026-12-23 23:15 IST

---

## Status Tracker (for AI continuity)

| Phase | Name | Status | Notes |
|-------|------|--------|-------|
| 0 | Preparation | **COMPLETED** | Next.js scaffold under `/next` |
| 1 | Shared Foundation | **IN PROGRESS** | Icon, useCart, useAuth, Navbar done; wishlist + polish remaining |
| 2 | Home Page | Pending | |
| 3 | Shop Page | Pending | |
| 4 | Product Detail | Pending | |
| 5 | Auth & Account | Pending | |
| 6 | Polish & Optimization | Pending | |
| 7 | Optional / Future | Pending | |

**How to continue in a new chat:**  
1. Read this `task.md`.  
2. Code lives in the `next/` directory.  
3. Continue from the first unchecked item below.  
4. After work, update Status Tracker + checkboxes and commit.

---

## Phase 0 – Preparation ✅ COMPLETED
- [x] Next.js + TypeScript + Tailwind scaffold
- [x] Assets copied to `next/public/assets/`
- [x] Firebase env config
- [x] TypeScript interfaces
- [x] Design tokens + fonts

## Phase 1 – Shared Foundation (IN PROGRESS)

### Done
- [x] `components/ui/Icon.tsx` – dual-icon system (default + fill)
- [x] `lib/utils/cn.ts` – className helper
- [x] `lib/hooks/useCart.ts` – localStorage (`hnvp_cart`) + badge totals
- [x] `lib/hooks/useAuth.ts` – Firebase Auth listener + signIn/signUp/Google/signOut
- [x] `components/layout/Navbar.tsx` – desktop + mobile drawer, cart popup, profile dropdown
- [x] Wired Navbar into `app/layout.tsx`

### Still to do in Phase 1
- [ ] `cd next && npm install` (ensure firebase + deps are installed)
- [ ] `lib/hooks/useWishlist.ts`
- [ ] Improve SearchBar (live search against products)
- [ ] Skeleton loader component
- [ ] Auth modal (can be part of Phase 5 if preferred)
- [ ] Basic visual polish / hover states on icons via CSS

## Phase 2 – Home Page
- [ ] Hero Slider, Top Selling, Combo Offer, Category blocks, Promo popup

## Phase 3 – Shop Page
- [ ] `/shop` + ProductCard + filters + search

## Phase 4 – Product Detail
- [ ] `/product/[id]` + quantity + wishlist + generateMetadata

## Phase 5 – Auth & Account
- [ ] Auth Modal + account page + wishlist sync

## Phase 6 – Polish
- [ ] next/image, a11y, Lighthouse, clean secrets

## Phase 7 – Future
- [ ] Checkout, orders, admin, PWA

---

## Key Files Created in Phase 1

```
next/
├── components/
│   ├── ui/Icon.tsx
│   └── layout/Navbar.tsx
├── lib/
│   ├── hooks/useCart.ts
│   ├── hooks/useAuth.ts
│   └── utils/cn.ts
└── app/layout.tsx   (now includes <Navbar />)
```

## Immediate Next Actions

1. Finish remaining Phase 1 items (wishlist hook, search, skeleton).
2. Or start Phase 2 (Home page sections) if Navbar is good enough.
3. Always `npm install` inside `next/` before running `npm run dev`.

---

**Cart key:** `hnvp_cart` (compatible with old site)  
**Brand:** #E61D26  
**Firebase project:** happynonvegpickles-f2636
