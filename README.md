# strpd-website

STRPD is a premium Pokémon TCG collectibles marketplace (Vietnam first, i18n-ready). Dark atelier storefront — custom, not a template.

## Stack

Next.js (App Router) · TypeScript · Tailwind · Drizzle · PostgreSQL · Redis · Better Auth · next-intl

## Setup

```bash
cp .env.example .env
docker compose up -d
npm install
npx drizzle-kit push
npx tsx src/db/seed.ts
npm run dev
```

Without Docker, set `DATABASE_URL=pglite:./data/strpd` in `.env`, then run `npx drizzle-kit push` and `npx tsx src/db/seed.ts`.

Open [http://localhost:3000](http://localhost:3000).

Seed accounts (password `AtelierAdmin1!`):

- `admin@strpd.local`
- `seller@strpd.local`
- `buyer@strpd.local`

Brand assets live in `public/brand/` and color tokens in `src/styles/tokens.css`.
