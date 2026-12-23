# Happy NonVeg Pickles – Next.js App

Next.js + TypeScript migration of the Happy NonVeg Pickles storefront.

**Repo:** https://github.com/happynonvegpickles/User  
**App folder:** `next/`  
**Plan:** see `../task.md`

## Stack

- Next.js 16 (App Router) + React 19 + TypeScript
- Tailwind CSS v4
- Firebase Auth + Firestore

## Quick start (local)

```bash
cd next
cp .env.local.example .env.local   # already has the public Firebase keys
npm install
npm run dev
```

Open http://localhost:3000

> If `npm install` is slow or runs out of memory, use **GitHub Codespaces** or **Vercel** (below).

## Deploy on Vercel (recommended if you can’t run locally)

1. Go to [vercel.com](https://vercel.com) → **Add New Project**
2. Import `happynonvegpickles/User`
3. **Root Directory:** set to `next`
4. Framework: Next.js (auto-detected)
5. Environment variables – copy from `.env.local.example`:

| Name | Value |
|------|--------|
| `NEXT_PUBLIC_FIREBASE_API_KEY` | `AIzaSyCZbCr-Zt5KQblRQ8Pk58KuinCVP-TlXGo` |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | `happynonvegpickles-f2636.firebaseapp.com` |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | `happynonvegpickles-f2636` |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | `happynonvegpickles-f2636.firebasestorage.app` |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | `802823212924` |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | `1:802823212924:web:d82c92737ffa950798def9` |

6. Deploy → you get a live URL.

## GitHub Codespaces

1. On the GitHub repo → **Code** → **Codespaces** → Create
2. Terminal:

```bash
cd next && npm install && npm run dev
```

## What’s done

| Phase | Status |
|-------|--------|
| 0 Preparation | ✅ |
| 1 Shared foundation (Navbar, hooks, search) | ✅ |
| 2 Home page (Hero, Top Selling, Combo, Categories, Promo) | ✅ |
| 3 Shop page | Next |
| 4 Product detail | Pending |
| 5 Auth & account | Pending |

## Structure

```
next/
  app/           # pages + layout + globals.css
  components/
    home/        # HeroSlider, Combo, Categories, Promo…
    layout/      # Navbar, SearchBar
    product/     # ProductCard
    ui/          # Icon, Skeleton
  lib/
    firebase/    # client SDK
    hooks/       # useCart, useAuth, useLanding, useProducts…
    types/
    constants/   # badges
  public/assets/ # SVGs + logo
```

## Notes

- Cart localStorage key: `hnvp_cart`
- Brand red: `#E61D26`
- Landing data: Firestore `landing_page/master`
- Products on home: from category docs; search uses `collectionGroup('products')`
