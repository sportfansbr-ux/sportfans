# DEPLOY.md

## Deploy Frontend (Vercel)
1. Push the repo to GitHub.
2. Create a new project on Vercel and import the GitHub repo. Set the root to `/frontend`.
3. Set environment variable: `NEXT_PUBLIC_API_URL` -> your backend URL.
4. Deploy.

## Deploy Backend (Railway)
1. In Railway, create a new project and deploy from GitHub, root `/backend`.
2. Set environment variables from `backend/.env.example`.
3. Add a PostgreSQL plugin (Railway or external). Copy the DATABASE_URL to Railway env.
4. Run `npx prisma migrate deploy` in the Railway deployment or use release command.

## Notes
- Uploads: switch `/api/upload` to S3/Spaces/R2 before production.
- Payment keys: use Stripe & Mercado Pago test keys first, then replace with live.
