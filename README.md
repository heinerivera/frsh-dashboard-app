# FRSH Dashboard

Retail / e-commerce operations dashboard for FRSH Co. — a fashion brand with
stores in Puerto Rico, Madrid, and a Shopify web store.

**Status:** This repository currently ships the **frontend foundation only**
(Prompt 1 of the remediation plan). The production backend — database,
authentication, Shopify sync, and file-upload ingestion — arrives in a
subsequent phase ("Prompt 2"). The app runs today against a hardcoded
**demo data source** that exercises every view; when real data sources land,
swapping them in is a file-level change to `client/src/data/`.

## Stack

- React 19 + TypeScript + Vite + Wouter
- Radix UI + Tailwind CSS 4
- Recharts for data viz
- Zod for shared schemas (`shared/schemas/`)
- Express (reserved for the backend that lands in Prompt 2)
- pnpm 10 (via corepack)

## Getting started

```bash
corepack enable           # one-time, so pnpm is on PATH
pnpm install --frozen-lockfile
cp .env.example .env      # fill in values you care about; all are optional in demo mode
pnpm dev                  # http://localhost:3000
```

You should see the "📁 DEMO MODE" banner at the top of every page — that's
intentional. It disappears once a live `DataSource` is wired up.

## Local Postgres (for Phase 9+ backend work)

The backend uses Postgres via Drizzle ORM. For local dev, start a disposable
container:

```bash
docker run --name frsh-pg \
  -e POSTGRES_PASSWORD=dev \
  -e POSTGRES_DB=frsh \
  -p 5432:5432 \
  -d postgres:16

pnpm db:migrate          # applies all migrations
pnpm db:studio           # optional — browse tables at https://local.drizzle.studio
```

To stop/remove:

```bash
docker stop frsh-pg && docker rm frsh-pg
```

The default `DATABASE_URL` in `.env.example` matches this container. If you
run your own Postgres, update `DATABASE_URL` accordingly. The dashboard still
boots in demo mode without a database — the API layer lands in Phase 10.

## Useful scripts

| Script              | What it does                                       |
|---------------------|----------------------------------------------------|
| `pnpm dev`          | Vite dev server with HMR                           |
| `pnpm run build`    | Production build (frontend + server entry)         |
| `pnpm run preview`  | Serve the production build locally                 |
| `pnpm run check`    | `tsc --noEmit`                                     |
| `pnpm test`         | Run unit tests (Vitest)                            |
| `pnpm run format`   | Prettier write                                     |
| `pnpm db:generate`  | Generate a new Drizzle migration from schema diff  |
| `pnpm db:migrate`   | Apply pending migrations to `DATABASE_URL`         |
| `pnpm db:studio`    | Open Drizzle Studio against `DATABASE_URL`         |

## Project layout

```
client/src/
├── App.tsx                # router + demo-mode banner
├── main.tsx               # StrictMode + ErrorBoundary root
├── components/            # shared UI
├── data/
│   ├── DataSource.ts      # interface every source implements
│   ├── hooks.ts           # useProducts / useInventory / useShopifyOrders / useSizeMatrix
│   ├── index.ts           # active-source picker (demo or API based on VITE_API_URL)
│   └── sources/
│       ├── DemoDataSource.ts  # dev-mode schema-validated demo source
│       └── ApiDataSource.ts   # REST backend source
├── lib/
│   ├── constants.ts       # NEON palette, logo URL, APP_SETTINGS
│   ├── currency.ts        # formatUSD/EUR, FX rate, formatPct
│   └── utils.ts
└── pages/                 # one file per top-level route
shared/
├── const.ts
├── demoData.ts            # hardcoded seed data (used by demo source AND db:seed)
├── stats.ts               # computeStats() — pure function of data, used client + server
└── schemas/               # Zod schemas (Product, SizeRow, InventoryRow, ShopifyOrder, DataProvenance)
server/
└── index.ts               # minimal Express entry (placeholder for Prompt 2)
```

## Data model notes

- Currency is **explicit**: `unit_cost_eur` and `retail_price_usd`. FX rate
  lives in `client/src/lib/currency.ts` (`DEFAULT_EUR_USD`) and is threaded
  through `computeStats(...)` explicitly.
- Margins, revenue, COGS, and in-stock counts are **computed**, never stored
  — see `client/src/lib/stats.ts`.
- `ShopifyOrder.total` must equal the sum of `items[].price` (enforced by
  `.refine()` in `shared/schemas/shopify.ts`). The demo data obeys this.

## Shopify — Protected Customer Data approval

The Phase 11a Shopify integration requests the `read_orders` scope, which
Shopify classifies as **Protected Customer Data (PCD)**. Without PCD
approval from Shopify Partners, the install still succeeds but three
webhook registrations fail with HTTP 403:

- `orders/create`
- `orders/updated`
- `orders/cancelled`

`products/update` and `inventory_levels/update` register without approval,
so the integration partially works in dev. Before shipping to production,
request PCD access in Shopify Partners → App setup → *Protected customer
data access*. See the TODO in
`server/integrations/shopify/register-webhooks.ts` and Shopify's docs:
<https://shopify.dev/docs/apps/launch/protected-customer-data>.

## What Prompt 2 will add

- A real Express/Postgres backend with auth.
- Shopify OAuth + webhook receiver (schema already roughed in).
- XLSX/CSV uploads for wholesale, POS exports, purchase orders.
- An `ApiDataSource` that swaps in for `DemoDataSource` without touching page components.

## Reporting problems

Keep additions terse. If you find demo data that doesn't round-trip through
the Zod schemas, `DemoDataSource` will throw in dev — fix the data in
`shared/demoData.ts`, not the schema.
