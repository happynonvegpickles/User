# Migration Plan: Happy NonVeg Pickles → Next.js + TypeScript

**Source Repo:** https://github.com/happynonvegpickles/User  
**Target Stack:** Next.js 15 (App Router) + TypeScript + React 19  
**Date:** 2026-12-23

---

## 1. Current Codebase Analysis

### File Structure
```
User/
├── assets/               # 30+ SVG icons (dual default/fill pairs) + logo.png
├── index.html            # Landing / Home page (~144 KB)
├── shop.html             # Product listing / Shop page (~126 KB)
├── view.html             # Product detail page (~139 KB)
└── navbar.html           # Standalone / experimental navbar (~81 KB)
```

### Key Observations

| Aspect | Current State | Pain Points |
|--------|---------------|-------------|
| **Architecture** | 4 monolithic HTML files | Extreme duplication of navbar, CSS, Firebase config, cart logic |
| **Styling** | Inline `<style>` blocks (thousands of lines) | No shared CSS, hard to maintain, no CSS modules/Tailwind |
| **State** | `localStorage` for cart; Firestore for products/wishlist/user | No shared state layer; race conditions possible |
| **Auth** | Firebase Auth (email/password + Google?) via client SDK | Config hardcoded in every file; API key exposed |
| **Data** | `collectionGroup('products')` + `landing_page/master` doc | Client-side only fetching; no caching/SSR |
| **Icons** | Dual SVG system (`.d` default + `.f` fill) with CSS opacity swap | Repeated markup for every icon |
| **Responsiveness** | Separate desktop (`.nb-desk`) / mobile (`.nb-mob`) trees | Duplicated HTML structures |
| **JS** | Mix of classic scripts + ES modules (Firebase v11) | No modules, no TypeScript, global variables |

### Core Features Present
- **Home (`index.html`)**: Hero slider, Top Selling, Combo Offers, Category blocks, Promo popup, Skeleton loader
- **Shop (`shop.html`)**: Product grid, category filters, search, sorting
- **Product Detail (`view.html`)**: Single product view, quantity selector, add-to-cart, related items
- **Shared**: Fixed navbar (desktop + mobile drawer), live search, cart popup, wishlist, auth modal, profile dropdown

### Tech Used Today
- Firebase project: `happynonvegpickles-f2636`
- Fonts: DM Sans, IBM Plex Sans/Serif, Cormorant Garamond
- Icons: Custom SVGs in `/assets` + Font Awesome 6.5
- Brand color: `#E61D26` / `#c01820`

---

## 2. Migration Goals

1. **Eliminate duplication** → Shared layout, components, hooks, and utilities
2. **Type safety** → Full TypeScript coverage for products, cart, user, API responses
3. **Better DX & performance** → Next.js App Router, Server Components where possible, React Server Components + Client Components split
4. **SEO & speed** → Static generation / ISR for product pages, optimized images
5. **Maintain existing UX** → Keep visual design, dual-icon system, mobile drawer, cart popup behavior
6. **Secure Firebase** → Move config to env vars; prefer Admin SDK on server where appropriate
7. **Scalable structure** → Easy to add checkout, orders, admin later

---

## 3. Recommended Target Architecture

```
hnvp-next/                     # New Next.js project
├── app/
│   ├── layout.tsx             # Root layout (fonts, providers, Navbar)
│   ├── page.tsx               # Home (index.html →)
│   ├── shop/
│   │   └── page.tsx           # Shop listing
│   ├── product/
│   │   └── [id]/
│   │       └── page.tsx       # Product detail (view.html →)
│   ├── cart/
│   │   └── page.tsx           # Full cart page (optional)
│   ├── wishlist/
│   │   └── page.tsx
│   ├── account/
│   │   └── page.tsx
│   └── api/                   # Route handlers if needed
├── components/
│   ├── layout/
│   │   ├── Navbar.tsx
│   │   ├── MobileDrawer.tsx
│   │   ├── CartPopup.tsx
│   │   ├── ProfileDropdown.tsx
│   │   └── SearchBar.tsx
│   ├── product/
│   │   ├── ProductCard.tsx
│   │   ├── ProductGrid.tsx
│   │   ├── QuantitySelector.tsx
│   │   └── Badge.tsx
│   ├── home/
│   │   ├── HeroSlider.tsx
│   │   ├── TopSelling.tsx
│   │   ├── ComboOffer.tsx
│   │   └── CategoryBlock.tsx
│   ├── auth/
│   │   └── AuthModal.tsx
│   └── ui/
│       ├── Icon.tsx           # Dual-icon component
│       ├── Button.tsx
│       └── Skeleton.tsx
├── lib/
│   ├── firebase/
│   │   ├── client.ts          # Client SDK
│   │   ├── admin.ts           # Optional server Admin SDK
│   │   └── config.ts
│   ├── types/
│   │   ├── product.ts
│   │   ├── cart.ts
│   │   └── user.ts
│   ├── hooks/
│   │   ├── useCart.ts
│   │   ├── useWishlist.ts
│   │   ├── useAuth.ts
│   │   └── useProducts.ts
│   └── utils/
│       ├── cart.ts
│       └── format.ts
├── public/
│   └── assets/                # Migrated SVGs + logo
├── styles/
│   └── globals.css            # Tailwind + CSS variables
├── .env.local                 # Firebase keys (never commit)
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

### Suggested Stack Additions
- **Styling:** Tailwind CSS + CSS variables (preserve existing design tokens)
- **State:** Zustand or React Context + `useSyncExternalStore` for cart (localStorage)
- **Data fetching:** Firebase client SDK in Client Components; optional React Query / SWR
- **Images:** `next/image` for product photos + logo
- **Icons:** Keep dual-SVG system via a typed `<Icon name="cart" />` component

---

## 4. Phased Task List

### Phase 0 – Preparation (1–2 days)
- [ ] Create new Next.js 15 project with TypeScript (`npx create-next-app@latest hnvp-next --typescript --tailwind --eslint --app --src-dir=false`)
- [ ] Set up GitHub repo (or new branch) and push initial scaffold
- [ ] Copy `/assets` folder into `public/assets`
- [ ] Add Firebase config to `.env.local` (NEXT_PUBLIC_FIREBASE_*)
- [ ] Define core TypeScript interfaces (`Product`, `CartItem`, `User`, `Category`, `Badge`)
- [ ] Extract design tokens into CSS variables / Tailwind theme (colors, shadows, font sizes)

### Phase 1 – Shared Foundation (2–3 days)
- [ ] Create `lib/firebase/client.ts` (initializeApp once)
- [ ] Implement `Icon` component that accepts name + variant and renders dual SVG
- [ ] Build `Navbar` (desktop + mobile) as a single shared Client Component
- [ ] Implement `CartPopup`, `ProfileDropdown`, `SearchBar`, `MobileDrawer`
- [ ] Create `useCart` hook (localStorage + badge updates)
- [ ] Create `useAuth` hook (Firebase Auth listener)
- [ ] Create `useWishlist` hook
- [ ] Add root `layout.tsx` that wraps everything with providers + Navbar
- [ ] Port skeleton loader / loading states

### Phase 2 – Home Page (2 days)
- [ ] Port Hero Slider (Client Component with autoplay)
- [ ] Port Top Selling section (fetch from Firestore)
- [ ] Port Combo Offer section
- [ ] Port Category blocks
- [ ] Port Promo popup
- [ ] Match existing visual design pixel-close
- [ ] Add loading skeletons that match current `sk-root`

### Phase 3 – Shop Page (2 days)
- [ ] Create `/shop` route
- [ ] Product grid with filters (category, search, sort)
- [ ] Reuse `ProductCard` component
- [ ] Live search that reuses the same product cache
- [ ] Pagination or infinite scroll (decide based on product count)

### Phase 4 – Product Detail (1–2 days)
- [ ] Dynamic route `/product/[id]`
- [ ] Fetch single product (prefer server-side if possible, or client)
- [ ] Quantity selector, Add to Cart, Wishlist toggle
- [ ] Related products section
- [ ] SEO metadata (`generateMetadata`)

### Phase 5 – Auth & Account (1–2 days)
- [ ] Port Auth Modal (login / signup / forgot password)
- [ ] Protected routes / account page
- [ ] Sync wishlist with Firestore when logged in
- [ ] Profile dropdown actions

### Phase 6 – Polish & Optimization (2–3 days)
- [ ] Convert remaining CSS to Tailwind + CSS modules where needed
- [ ] Optimize images with `next/image`
- [ ] Add proper error boundaries and toast notifications
- [ ] Accessibility pass (ARIA, keyboard nav for modals/drawers)
- [ ] Performance: Lighthouse audit, reduce bundle size
- [ ] Mobile testing (drawer, cart popup, search)
- [ ] Remove all hardcoded Firebase keys from client code
- [ ] Write basic README and deployment notes (Vercel recommended)

### Phase 7 – Optional / Future
- [ ] Checkout flow + payment (Razorpay / Stripe)
- [ ] Order history
- [ ] Admin dashboard (separate app or route group)
- [ ] PWA support
- [ ] Analytics (GA4 / Firebase Analytics)

---

## 5. Data Model (TypeScript Interfaces – Draft)

```ts
// lib/types/product.ts
export interface Product {
  productId: string;
  name: string;
  price: number;
  originalPrice?: number;
  description?: string;
  images: string[];
  category: string;
  badges?: string[];          // 'bestseller' | 'spicy' | 'new' | ...
  stock?: number;
  unit?: string;              // e.g. "250g", "500g"
  // ... other fields discovered in Firestore
}

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
  note?: string;
}

export interface BadgeConfig {
  key: string;
  label: string;
  icon: string;
  cls: string;
}
```

---

## 6. Risk & Migration Notes

| Risk | Mitigation |
|------|------------|
| Visual regression | Side-by-side comparison; keep original CSS variables |
| Firebase quota / security rules | Review existing rules before increasing client reads |
| Cart loss on migration | Keep same `localStorage` key (`hnvp_cart`) |
| SEO loss | Use `generateMetadata` + static generation for products |
| Large JS bundles | Code-split cart/auth modals; prefer Server Components for static content |

---

## 7. Immediate Next Actions

1. Create the Next.js project and push to a new repo or branch.
2. Extract and type the Product interface by inspecting a few Firestore documents.
3. Build the shared `Navbar` + `Icon` + `useCart` first — this removes the biggest duplication.
4. Migrate Home page next (highest traffic).

---

**Owner:** You + AI pair  
**Estimated total effort:** 10–14 focused days for a solid v1 parity migration.

Once you approve this plan (or request changes), we can start Phase 0 and begin scaffolding the Next.js project.
