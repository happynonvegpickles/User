# Migration Plan: Happy NonVeg Pickles → Next.js + TypeScript

**Source Repo:** https://github.com/happynonvegpickles/User  
**Target Stack:** Next.js (App Router) + TypeScript + React + Tailwind  
**Last Updated:** 2026-12-24 00:45 IST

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
| 7 | Optional / Future | **NEXT** | Checkout, orders, wishlist page, admin, PWA |

**How to continue in a new chat:**  
1. Read this `task.md`.  
2. Code lives in `next/`.  
3. Start Phase 7 features (checkout / orders / wishlist page).  
4. Update this tracker after work and commit.

---

## Phase 5 ✅ COMPLETED – Auth & Account

### Files created / updated
```
next/lib/hooks/useAuth.ts
next/components/auth/AuthModal.tsx
next/components/auth/AuthModalContext.tsx
next/components/providers/AppProviders.tsx
next/components/account/AccountPageClient.tsx
next/app/account/page.tsx
next/app/layout.tsx
next/components/layout/Navbar.tsx
next/components/product/ProductDetailClient.tsx
```

### Checklist
- [x] Auth modal (email login/signup, Google, forgot password)
- [x] Account page (profile, cart/wishlist counts, sign out)
- [x] Navbar Login opens modal
- [x] Product wishlist prompts login via modal
- [ ] Cart sync to Firestore (optional, deferred)

---

## Phase 6 ✅ COMPLETED – Polish

### Changes
- `next/image` for ProductCard, HeroSlider, CategoryCircles, ComboSection, ProductDetail gallery
- AuthModal: Escape key closes dialog
- PromoPopup: meaningful image alt text
- Richer `generateMetadata` for `/product/[id]` via server Firestore fetch (`lib/firebase/server-product.ts`)
- Local Firebase config: `.env.local` created from original project (gitignored; see `.env.local.example`)

### Checklist
- [x] next/image for product/hero/category/combo images
- [x] a11y: Escape on auth modal, existing labels/roles retained
- [ ] Full Lighthouse audit (manual / deploy)
- [x] Richer product generateMetadata via server fetch

---

## Phase 7 – Future (NEXT)
- [ ] Checkout flow
- [ ] Orders page / history
- [ ] Dedicated wishlist page
- [ ] Cart sync to Firestore
- [ ] Admin / PWA

---

## Key Constants
- Cart key: `hnvp_cart`
- Brand: `#E61D26`
- Firebase: `happynonvegpickles-f2636`
- Auth: Firebase Auth email + Google
- User docs: `users/{uid}`

## Local setup
```bash
cd next
cp .env.local.example .env.local   # or use committed values in example
npm install
npm run dev
```
