# Happy NonVeg Pickles – Next.js App

Next.js + TypeScript storefront for Happy NonVeg Pickles.

**Repo:** https://github.com/happynonvegpickles/User  
**Plan:** see `task.md`

## Stack

- Next.js 16 (App Router) + React 19 + TypeScript
- Tailwind CSS v4
- Firebase Auth + Firestore

## Quick start

```bash
cp .env.local.example .env.local
npm install
npm run dev
```

Open http://localhost:3000

## Deploy on Vercel

1. Import this GitHub repo on [vercel.com](https://vercel.com)
2. Root directory: **.** (repo root)
3. Framework: Next.js (auto-detected)
4. Env vars: copy from `.env.local.example` (`NEXT_PUBLIC_FIREBASE_*`)
5. Deploy

## Project layout

```
app/           # App Router pages
components/    # UI + feature components
lib/           # Firebase, hooks, types
public/        # Static assets + PWA manifest
task.md        # Migration phase tracker
```
