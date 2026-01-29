# Odoo Restaurant POS (Next.js)

Modern restaurant point-of-sale with cashier dashboard, kitchen display, customer screen, and reporting built on the Next.js App Router, Prisma, and PostgreSQL.

## Live Demo

- URL: https://odoo-res-pos-seven.vercel.app/dashboard
- Credentials: `admin@spicegarden.com` / `Admin@123`

## Features

- POS workflows: product catalog, category tabs, cart, payments, and receipt-like confirmations.
- Multi-surface experience: cashier dashboard, kitchen tickets, and customer-facing display flows.
- Restaurant setup: floors, tables, POS terminals, payment methods, and session management.
- Orders and payments: dine-in vs self-order tokens, order statuses, payment methods (cash, card/digital, UPI QR).
- Reporting: sales summaries, customers, and products with charting via `recharts`.
- Auth: email/password with signed HTTP-only cookie tokens and configurable secrets.
- Data: Prisma schema plus comprehensive seed scripts for realistic restaurant data.

## Tech Stack

- Next.js 16 (App Router) + React 19 + TypeScript
- Styling: Tailwind CSS 4 + Radix UI primitives + lucide icons
- Data: Prisma ORM + PostgreSQL
- Charts and UI: recharts, sonner toasts, class-variance-authority utilities

## Quick Start

1) Install dependencies

```bash
npm install
```

2) Configure environment (see `.env.example` below)

3) Set up database

```bash
# apply migrations
npx prisma migrate dev --name init

# seed with realistic restaurant data
npm run db:seed
# or for a lighter dataset
npm run db:seed:basic
```

4) Run the app

```bash
npm run dev
# open http://localhost:3000
```

## Environment

Create a `.env` file in the project root:

```bash
# Database
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/res_pos"
DIRECT_URL="postgresql://USER:PASSWORD@localhost:5432/res_pos"

# Auth / cookies
AUTH_SECRET="replace-me"
AUTH_COOKIE_NAME="auth_token"
AUTH_COOKIE_MAX_AGE=604800

# Optional (used as fallback for AUTH_SECRET)
NEXTAUTH_SECRET="replace-me"
```

## Database & Seeding

- Prisma schema: `prisma/schema.prisma`
- Primary seed (rich data, customers, orders, menus): `npm run db:seed` → `prisma/seed_comprehensive.ts`
- Basic seed (minimal): `npm run db:seed:basic` → `prisma/seed.ts`
- Reset locally: `npm run db:reset` (drops data, re-runs migrations, seeds comprehensive set)

## Scripts

- `npm run dev` — start Next.js in dev mode
- `npm run build` / `npm run start` — production build and serve
- `npm run lint` — lint with ESLint
- `npm run db:seed` / `db:seed:basic` / `db:reset` — database helpers

## Project Map

- `app/` — App Router pages and API route handlers (`app/api/*`)
- `components/` — shared UI (POS widgets, dashboard modals, kitchen cards, landing sections)
- `lib/` — Prisma client setup, utilities, auth config
- `prisma/` — schema and seed scripts
- `public/` — static assets
- `types/` — shared TypeScript types

## Authentication

- Credentials are hashed using `scrypt` and signed into an HTTP-only cookie token.
- Configurable via `AUTH_SECRET`, `AUTH_COOKIE_NAME`, and `AUTH_COOKIE_MAX_AGE`.

## Deployment Notes

- Target: Vercel (works with the provided demo URL).
- Required env on the host: `DATABASE_URL`, `DIRECT_URL` (optional), `AUTH_SECRET` (or `NEXTAUTH_SECRET`).
- Ensure the database allows connections from your hosting environment and run `npm run db:seed` once after migrations for starter data.
