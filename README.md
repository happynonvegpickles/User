# Happy NonVeg Pickles – Next.js App

Next.js + TypeScript storefront for Happy NonVeg Pickles.

**Repo:** https://github.com/happynonvegpickles/User  
**Plan:** see `task.md`

## Stack

- Next.js 16 (App Router) + React 19 + TypeScript
- Tailwind CSS v4
- Firebase Auth + Firestore

## Local development

```bash
cp .env.local.example .env.local
npm install
npm run dev
```

Open http://localhost:3000

## Deploy on Vercel

1. Import this GitHub repo on [vercel.com](https://vercel.com)
2. **Root Directory:** leave blank / `.` (repo root)
3. **Framework Preset:** Next.js
4. **Build Command:** `npm run build` *(default — do not paste the local `cp` / `npm run dev` lines)*
5. **Install Command:** `npm install`
6. **Environment Variables** (Project → Settings → Environment Variables), from `.env.local.example`:

| Name | Value |
|------|--------|
| `NEXT_PUBLIC_FIREBASE_API_KEY` | *(from example file)* |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | `happynonvegpickles-f2636.firebaseapp.com` |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | `happynonvegpickles-f2636` |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | `happynonvegpickles-f2636.firebasestorage.app` |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | `802823212924` |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | `1:802823212924:web:d82c92737ffa950798def9` |

7. Deploy

`vercel.json` in this repo also sets `buildCommand` to `npm run build` so overrides that run `npm run dev` will not be needed.

## Project layout

```
app/           # App Router pages
components/    # UI + feature components
lib/           # Firebase, hooks, types
public/        # Static assets + PWA manifest
task.md        # Migration phase tracker
```

## Order security setup

Orders are priced and saved by `/api/orders`. Do these steps in order.

1. Firebase console → Project settings → Service accounts → Generate new private key.
2. In the host's environment variables add `FIREBASE_SERVICE_ACCOUNT` with the whole JSON file as its value. Keep it secret: never commit it or prefix it with `NEXT_PUBLIC_`. Redeploy.
3. Place a test order.
4. Compare `firestore.rules` with the rules now in the console, then publish: `npx firebase-tools deploy --only firestore --project <project-id>`.

The rules only let accounts with the custom claim `admin: true` change products, categories, combos, the landing page or order status from a browser.

Run the cart and pricing tests with `npm test`.
