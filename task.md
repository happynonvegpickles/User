# Migration Plan: Happy NonVeg Pickles → Next.js + TypeScript

**Source Repo:** https://github.com/happynonvegpickles/User  
**Target Stack:** Next.js (App Router) + TypeScript + React + Tailwind  
**Last Updated:** 2026-12-24 00:20 IST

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
| 6 | Polish & Optimization | **NEXT** | next/image, a11y, Lighthouse, metadata |
| 7 | Optional / Future | Pending | Checkout, orders, admin, PWA |

**How to continue in a new chat:**  
1. Read this `task.md`.  
2. Code lives in `next/`.  
3. Start Phase 6 (Polish) or Phase 7 features.  
4. Update this tracker after work and commit.

---

## Phase 5 ✅ COMPLETED – Auth & Account

### Files created / updated
```
next/lib/hooks/useAuth.ts                 # signUp with name, Google, reset password, user doc
next/components/auth/AuthModal.tsx        # login / signup / Google / forgot
next/components/auth/AuthModalContext.tsx # openAuthModal() app-wide
next/components/providers/AppProviders.tsx
next/components/account/AccountPageClient.tsx
next/app/account/page.tsx
next/app/layout.tsx                       # wraps AppProviders
next/components/layout/Navbar.tsx         # opens modal instead of /login
next/components/product/ProductDetailClient.tsx  # wishlist → auth modal
```

### Checklist
- [x] Auth modal (email login/signup, Google, forgot password)
- [x] Account page (profile, cart/wishlist counts, sign out)
- [x] Navbar Login opens modal
- [x] Product wishlist prompts login via modal
- [ ] Cart sync to Firestore (optional, deferred)

---

## Phase 6 – Polish (NEXT)
- [ ] next/image for product/hero images where possible
- [ ] a11y pass (focus traps on modals, labels)
- [ ] Lighthouse / performance
- [ ] Richer product generateMetadata via server fetch

## Phase 7 – Future
- [ ] Checkout, orders, wishlist page, admin, PWA

---

## Key Constants
- Cart key: `hnvp_cart`
- Brand: `#E61D26`
- Firebase: `happynonvegpickles-f2636`
- Auth: Firebase Auth email + Google
- User docs: `users/{uid}`
