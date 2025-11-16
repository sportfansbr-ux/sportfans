# SportFans — Monorepo (Frontend + Backend)

This repository is a ready-to-customize scaffold for the **SportFans** e-commerce site.
It contains a Next.js frontend (with Tailwind) and an Express + Prisma backend (PostgreSQL).
Files here are intended for local testing and simple deploy (Vercel for frontend, Railway/Render for backend).

## Structure
- /frontend - Next.js app (pages, components, Tailwind)
- /backend  - Express API with Prisma (schema, upload, CSV import, Stripe & Mercado Pago hooks)
- /csv      - sample CSV products to import
- /logo     - generated SVG logo and favicon
- README with deploy steps and env examples (.env.example files inside each app)

## Quick start (local)

### Backend
1. `cd backend`
2. Copy `.env.example` to `.env` and fill values (DATABASE_URL, STRIPE_SECRET_KEY, MP_ACCESS_TOKEN, etc.).
3. `npm install`
4. `npx prisma generate && npx prisma migrate dev --name init`
5. `npm run dev` (runs on port 4000)

### Frontend
1. `cd frontend`
2. Copy `.env.example` to `.env.local` and set NEXT_PUBLIC_API_URL to your backend URL (e.g. http://localhost:4000)
3. `npm install`
4. `npm run dev` (Next.js runs on http://localhost:3000)

## Deploy suggestions
- Frontend: Vercel (connect GitHub repo, set env `NEXT_PUBLIC_API_URL`)
- Backend: Railway / Render (set DATABASE_URL and payment keys)
- Database: Neon / Supabase / Railway Postgres

## Notes about content
You confirmed permission to use content from the supplier. Still ensure you own rights for images before public launch (move to your CDN).

For detailed deploy steps, see `DEPLOY.md` in the repo.
