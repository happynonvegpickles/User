# Happy NonVeg Pickles – Next.js Migration

This is the Next.js + TypeScript version of the Happy NonVeg Pickles e-commerce site.

**Original HTML repo:** https://github.com/happynonvegpickles/User  
**Migration plan:** See `task.md` in the original repo.

## Stack

- Next.js (App Router)
- TypeScript
- Tailwind CSS v4
- Firebase (Auth + Firestore)

## Getting Started

1. Copy `.env.local.example` → `.env.local` and fill Firebase keys.
2. Install dependencies:

```bash
npm install
```

3. Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Project Structure

```
app/                  # App Router pages
components/           # React components (layout, product, ui…)
lib/
  firebase/           # Client SDK helpers
  types/              # TypeScript interfaces
  hooks/              # Custom React hooks
  utils/
public/assets/        # SVGs + logo from original site
```

## Migration Progress

See `task.md` for the full phased plan.  
**Current status:** Phase 0 (Preparation) completed.

## Notes for AI Continuity

- Cart key remains `hnvp_cart` for compatibility with existing localStorage data.
- Design tokens live in `app/globals.css`.
- Firebase config is environment-driven (`NEXT_PUBLIC_FIREBASE_*`).
- Dual-icon SVG system will be implemented in Phase 1 via `components/ui/Icon.tsx`.
- Original assets are in `public/assets/`.
