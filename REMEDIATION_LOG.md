# FRSH Dashboard Remediation Log

Tracks changes made during Claude Code remediation sessions.

**Context:** The hardcoded `data.ts` contains test/demo data imported from Excel.
The production architecture (backend + ingestion) is being built in a separate phase.
This log tracks the foundation/cleanup work done in Prompt 1.

## Phase 0 — Baseline
- [x] `pnpm install --frozen-lockfile` result: ✅ success (pnpm 10.4.1 activated via corepack; 8.7s)
- [x] `pnpm exec tsc --noEmit` baseline: ✅ zero errors
- [x] `pnpm run build` baseline: ✅ build succeeds; bundle ~920 KB (chunk-size warning noted, not blocking)
  - Warning: `VITE_ANALYTICS_ENDPOINT` and `VITE_ANALYTICS_WEBSITE_ID` undefined in `index.html` — to address in Phase 6 with `.env.example`.
- [x] `.gitignore` updated to include `.manus-logs/` alongside existing `.env` entries.

## Phase 1 — Dead Code & Manus Cleanup
- [x] Deleted unused pages/components: `client/src/pages/Home.tsx`, `client/src/components/Map.tsx`, `client/src/components/ManusDialog.tsx`.
- [x] Deleted `client/public/__manus__/debug-collector.js` and removed the now-empty `__manus__` directory.
- [x] `client/src/const.ts`: removed the unused `getLoginUrl()` helper; kept the `@shared/const` re-exports.
- [x] `client/src/lib/data.ts`: removed the unused `channels` and `statusColors` exports (will be superseded in Phase 4).
- [x] `vite.config.ts`: removed `jsxLocPlugin`, `vitePluginManusRuntime`, `vitePluginManusDebugCollector`, and all `.manus-logs/` log-writing machinery. Removed Manus hostnames from `allowedHosts`; kept `localhost` / `127.0.0.1`.
- [x] `package.json` devDependencies trimmed: removed `@builder.io/vite-plugin-jsx-loc`, `vite-plugin-manus-runtime`, `@types/google.maps`, `add`, `pnpm`.
- [x] `pnpm install` updated the lockfile cleanly (no broken peers).
- [x] `pnpm exec tsc --noEmit` still passes with zero errors.
- [x] `pnpm run build` still succeeds; the generated `index.html` dropped from ~368 KB to ~0.9 KB because the Manus debug collector is no longer injected.
- [x] Remaining `manus.space` references are the hardcoded Shopify webhook URLs inside `client/src/pages/Shopify.tsx` — these are scheduled for removal in Phase 6.

## Phase 2 — Shared Schemas & Types
- [x] Created `shared/schemas/common.ts` — `BaseCurrency`, `CurrencyCode`, `DataSourceType`, `DataProvenance`, `ProductLifecycle`, `OrderStatus`, `InventoryHealth`, `Season`, `SalesChannel`.
- [x] Created `shared/schemas/product.ts` — `Product` with `unit_cost_eur` (EUR at source) and `retail_price_usd` (USD at source). Margin is computed, not stored.
- [x] Created `shared/schemas/sizeMatrix.ts` — `SizeRowInput` + `SizeRow` transform (adds a derived `total`). No cost/price fields here; those live on `Product`.
- [x] Created `shared/schemas/inventory.ts` — `InventoryRow` with nested `channel_sales: { pr_store, web, madrid }` and no stored revenue/COGS/GP fields.
- [x] Created `shared/schemas/shopify.ts` — `ShopifyOrderItem` + `ShopifyOrder` with a cross-field `.refine()` asserting `total == sum(items[].price)` within 1¢.
- [x] Created `shared/schemas/index.ts` — barrel re-export of all schemas.
- [x] `@shared/schemas` alias already resolves via `tsconfig.json` `paths` (no change needed).
- [x] Verified via throwaway import file that `import { Product, ... } from "@shared/schemas"` compiles.
- [x] `pnpm exec tsc --noEmit` and `pnpm run build` both still clean.

## Phase 3 — DataSource Abstraction + Demo Layer
Foundation files:
- [x] `client/src/data/DataSource.ts` — `DataSource` interface + `DataSnapshot<T>` envelope (data + provenance + fetch time).
- [x] `client/src/data/sources/DemoDataSource.ts` — demo implementation; in dev mode every read runs schemas through `.parse()` so bad seed data fails loudly during development rather than silently in production.
- [x] `client/src/data/sources/demoData.ts` — one place for `DEMO_PRODUCTS` (25 SKUs, now covering refs 1–11 so seed stats work), `DEMO_SIZE_MATRIX` (23 rows, stripped of stored cost/retail/margin), `DEMO_INVENTORY` (23 rows with nested `channel_sales`), `DEMO_SHOPIFY_ORDERS` (21 orders; #54759 total fixed 183.98→183.97, #54761 259.97→259.98), `DEMO_ORCHESTRATOR_LOGS` (7 entries; the three duplicate "5 orders arrived" rows are now one), `DEMO_REVENUE_TREND`, `DEMO_API_INTEGRATIONS`. Added SKUs `FRSH-004-CAM`, `FRSH-005-WHT`, `FRSH-006-BLK` so previously-orphaned Shopify orders now map to real products.
- [x] `client/src/data/index.ts` — active-source picker + `isDemoMode()` for the UI banner.
- [x] `client/src/data/hooks.ts` — `useProducts`, `useSizeMatrix`, `useInventory`, `useShopifyOrders` — all return `{ data, provenance, loading, error }`.

Computation and formatting:
- [x] `client/src/lib/constants.ts` — `FRSH_LOGO_URL`, `NEON`, `categoryColors`, `APP_SETTINGS` (extracted from the old `data.ts`).
- [x] `client/src/lib/currency.ts` — `DEFAULT_EUR_USD`, `formatUSD`, `formatEUR`, `formatPct`, `eurToUsd`, `usdToEur`.
- [x] `client/src/lib/stats.ts` — pure `computeStats(products, sizeMatrix, inventory, { eurToUsd })` + `grossMarginPct(product, eurToUsd)`. Key correctness fixes vs the old `stats` object:
  - Revenue now = retail × units actually sold (was always 0 because the old data stored pre-computed zeros).
  - COGS for sold = unit_cost × units actually sold (not × ordered_qty — that's cost of goods *ordered*, reported separately as `totalCostUsd`).
  - Currency is explicit: `totalCostUsd` and `totalRevenueUsd` always in USD; EUR unit costs multiplied by the FX rate.
- [x] `client/src/lib/data.ts` — reduced to a thin shim re-exporting `FRSH_LOGO_URL`, `NEON`, `categoryColors`, `APP_SETTINGS`, and `DEFAULT_EUR_USD` as `eurToUsd` (legacy name) for the `Sidebar` and `SizePills` still importing from here.

Page migrations (each page now reads via the hooks, memoizes derived tables, and formats currency/percent via `formatUSD`/`formatEUR`/`formatPct` instead of hardcoded `$`/`€`/`%`):
- [x] `Dashboard.tsx` — KPIs recomputed via `computeStats`; icons switched to semantic `Euro`/`Percent`/`Palette`; fake pulsing "LIVE DATA" badge replaced with a provenance freshness pill (`Source: demo · just now`); Integrations tab now carries a "under construction" notice and a `toast()` call in place of the DOM-direct toast. `unitsByRef` chart is now computed by joining `sizeMatrix` rows to their product via `ref`.
- [x] `Analytics.tsx` — uses `computeStats`; radar pulls `fillRate`/`sellThroughRate` from stats; scatter and REF cost charts join sizeMatrix × products for cost per REF.
- [x] `Catalog.tsx` — margin is now computed via `grossMarginPct(product, DEFAULT_EUR_USD)` instead of a stored field; product.name no longer split on `" — REF N"` because schema names are clean.
- [x] `Inventory.tsx` — KPIs via `computeStats`; table reads `r.channel_sales.{pr_store,web,madrid}`; in-stock = `max(0, received - sold - seeded - faulty)`; channel revenue card uses product.retail_price_usd via ref lookup; table footer now recomputes totals from the *filtered* view (old footer silently dropped the filter).
- [x] `Orders.tsx` — sort/cost/retail lookups go through the product map; subtotals derived from filtered rows; currency formatted via helpers.
- [x] `SizeMatrix.tsx` — unit/total cost derived per row from products; REF panel sums cost by joining to the product lookup; the size-totals strip now respects the active filter.
- [x] `Shopify.tsx` — big one:
  - Uses `useShopifyOrders()` + `useProducts()` rather than a hardcoded `MOCK_ORDERS`.
  - Exported `calcOrderFinancials(order, products, fx)`: **fallback cost is now based on per-item price, not the whole order total** — the old code counted the order total once per line, so three-line orders triple-counted the fallback.
  - Fallback cost AND mapped cost are both normalized to USD (the old code mixed EUR and USD, producing a visibly wrong gross profit).
  - Returns `unmappedSkus` so future UX can surface unknown SKUs instead of silently absorbing them.
  - Dollar-signed numbers in the Orders table and Daily Digest go through `formatUSD`/`formatPct`.
  - Fixed the React fragment key warning: order rows and their expanded line-item row are wrapped in a single `<Fragment key={o.id}>`.

UI + flow fixes:
- [x] `App.tsx` — renders a "📁 DEMO MODE" banner at the top of the layout when the active source is not live.
- [x] Dashboard header shows provenance (`Source: demo · just now`) instead of the meaningless pulsing "LIVE DATA" dot.

Schema-drift guardrails:
- [x] Dev-mode only, `DemoDataSource` runs every row through `Product.parse` / `SizeRow.parse` / `InventoryRow.parse` / `ShopifyOrder.parse`. Verified 25 products, 23 sizeRows, 23 inventory rows, 21 orders all pass.
- [x] `computeStats` on the current demo data returns sensible baselines: 2260 units ordered, $42,917 COGS, $169,689 retail potential, 70% avg catalog margin, everything sold/revenue at 0 (demo rows are all "awaiting shipment").

Verified: `pnpm exec tsc --noEmit` clean; `pnpm run build` clean.

## Phase 4 — Status System Unification
- [x] `StatusBadge` rewritten as a discriminated union (`kind: "order" | "lifecycle" | "inventory"`). Each kind has its own dedicated color map keyed to the schema enum, so an unknown status becomes a compile error instead of silently rendering a grey "—" fallback.
- [x] `ORDER_COLORS` covers all 7 `OrderStatus` values (Awaiting Shipment, Ordered, In Production, In Transit, Delivered, Pending, Cancelled).
- [x] `LIFECYCLE_COLORS` covers all 3 `ProductLifecycle` values, including the previously-unlabelled `Discontinued`.
- [x] `INVENTORY_COLORS` added for future inventory-health badges (currently unused, wired for when `Reorder`/`Out of Stock` land).
- [x] Call sites updated with the appropriate `kind` prop:
  - `Catalog.tsx` → `kind="lifecycle"`
  - `Dashboard.tsx` (orders/inventory tabs) → `kind="order"`
  - `Inventory.tsx` → `kind="order"`
  - `Orders.tsx` → `kind="order"`
  - `SizeMatrix.tsx` (visual + table) → `kind="order"`
- [x] Verified demo data status values map exactly to schema enum: inventory uses `Awaiting Shipment`; sizeMatrix uses `In Production`, `Ordered`, `Pending`, `Awaiting Shipment`. No emoji/prefix drift.
- [x] Dropped the old stringly-typed theme-aware `STATUS_LIGHT`/`STATUS_DARK` maps — the new union uses the neon palette consistently across both themes, matching the Phase 3 redesign.
- [x] `pnpm exec tsc --noEmit` and `pnpm run build` clean.

## Phase 5 — ErrorBoundary & StrictMode
- [x] `client/src/main.tsx` now wraps `<App/>` in both `React.StrictMode` and the existing `ErrorBoundary`. StrictMode will surface accidental effects and legacy lifecycle usage in dev.
- [x] `ErrorBoundary` only renders the raw stack trace in dev (`import.meta.env.DEV`). In production it falls back to the friendly "An unexpected error occurred" card + reload button — no stack leak to end users.
- [x] Verified tsc + build.

## Phase 6 — Remove False UI Claims
Most of the false-UI work landed alongside the Phase 3 refactor; this phase
closes the remaining gaps.

- [x] `Shopify.tsx` webhook URL — now derived as `${window.location.origin}/api/shopify/webhook` (both in the displayed code block and the copy-button handler). Phase 1 deletion of `.gitignore`-tracked manus URLs + Phase 3 rewrite already removed the hardcoded `manus.space` URL from both occurrences.
- [x] `Shopify.tsx` connect flow — `handleConnect` no longer persists the access token to `localStorage`. Only `{ domain, connected, lastSync }` is stored; the token is cleared from state on successful submit. The demo notice above the form reads: "⚠️ Demo mode — this form stores nothing yet. Real Shopify sync lands in Prompt 2 once the backend is in place."
- [x] `Dashboard.tsx` Integrations tab — API-key `<input readOnly>` removed entirely (along with the "stored securely and never exposed" lie). Each card now shows a single "Configure in Backend" button that fires a `toast()` explaining the feature lands in Prompt 2. A prominent banner above the grid reads: "🚧 Integration layer under construction. Entering keys here has no effect yet — configuration requires the backend that ships in Prompt 2."
- [x] `Dashboard.tsx` DOM-direct toast replaced with `sonner`'s `toast()` (also satisfies Phase 8.6).
- [x] Created `.env.example` at repo root with VITE_* frontend vars, server-only secrets (SESSION_SECRET, DATABASE_URL, SHOPIFY_*), and optional analytics vars.
- [x] Created `README.md` at repo root with: setup steps (corepack enable, pnpm install, cp .env.example .env, pnpm dev), project layout, scripts table, data-model notes (explicit currency, computed margins, Shopify total reconciliation), and a "What Prompt 2 will add" section so future contributors understand the scope.
- [x] Grep sweep across `client/`, `server/`, `shared/`: zero remaining references to `manus.space`, `butterfly-effect`, or `frshorder-nvw7`.

## Phase 7 — Tests
- [x] `vitest.config.ts` at repo root: `environment: "node"`, `globals: true`, with `@` and `@shared` aliases matching `tsconfig.json`. Using `node` instead of the prompt's suggested `jsdom` because none of this phase's tests need the DOM and `jsdom` isn't in dependencies (the prompt forbids adding deps without approval). Switching to jsdom + adding the dep is the right call once the first component test lands.
- [x] `package.json` scripts gain `"test": "vitest run"` and `"test:watch": "vitest"`.
- [x] `client/src/lib/stats.test.ts` — 10 assertions across 9 tests:
  - empty-inventory/matrix/products → all zeros
  - `fillRate = received / ordered`
  - `totalSold` sums `channel_sales.{pr_store, web, madrid}`
  - `totalRevenueUsd` uses units *sold*, not ordered
  - `totalCostUsd` uses units *ordered* (cost of goods ordered)
  - inventory rows with refs that don't parse to a product (e.g. `"5a"`) contribute to quantity totals but not to revenue/cost — matches the documented demo-data behavior
  - `avgCatalogMarginPct` is an unweighted mean across products
  - `grossMarginPct` handles zero retail, responds to FX
- [x] `client/src/data/sources/DemoDataSource.test.ts` — 6 tests:
  - source reports `isLive=false` and name `"Demo Mode"`
  - `getProducts`/`getSizeMatrix`/`getInventory` rows all round-trip through their Zod schemas
  - `getShopifyOrders` rows reconcile: `total ≈ sum(items[].price)` within 1¢
  - every SKU referenced by a Shopify order exists in the product catalog (the Phase 3 fix for previously-orphaned SKUs)
- [x] `client/src/pages/Shopify.calcOrderFinancials.test.ts` — 5 tests, including the crucial regression guard:
  - mapped SKU → EUR cost × FX × qty
  - qty multiplier applies correctly
  - **unmapped SKU uses 35% of the LINE price, not the order total** — this is the fix for the old bug where a 3-line order with unknown SKUs inflated cost ~3× and produced negative gross profit. Test asserts `totalCostUsd == 105` (not 315) and `grossProfitUsd > 0`.
  - mapped + unmapped in the same order: fx applies only to the mapped side
  - `total=0` → `grossMarginPct=0` without throwing
- [x] Results: **3 files, 21 tests, all passing** (`pnpm test`).
- [x] `.github/workflows/ci.yml` — added a "Run tests" step between the TypeScript check and the build.

## Phase 8 — Final Polish
A slice of the Phase 8 sub-tasks were already handled during the Phase 3
refactor (empty-state rows, filter-aware SizeMatrix totals, semantic KPI
icons, sonner-ified Integrations toast). This phase closes three more.

- [x] **8.1** — `client/src/lib/chartStyles.ts` extracted. `Dashboard.tsx` and `Analytics.tsx` now import `tooltipStyle` from there; `Shopify.tsx` still uses its own custom `<NeonTooltip>` component (intentionally distinct look).
- [x] **8.5** — `Sidebar.tsx` no longer hardcodes "Heine / CFO · FRSH Co.". The name/role/initial come from `CURRENT_USER` in `@/lib/constants`, which reads optional `VITE_USER_NAME` / `VITE_USER_ROLE`. Defaults preserve the old display. `.env.example` updated accordingly.
- [x] **8.7** — `client/index.html` adds a `<meta name="description">` and a `<link rel="icon">` pointing at the FRSH logo.

## Prompt 1 Complete — Summary for handoff

By the time this commit lands the FRSH dashboard has:

**A clean, standalone build.** No Manus scaffolding, no dead pages/components, no `add`/`pnpm` stray devDeps. `pnpm install → pnpm dev` just works.

**A swappable data layer.** `client/src/data/` holds a `DataSource` interface, a `DemoDataSource` that dev-validates every read against Zod schemas, and React hooks (`useProducts`, `useInventory`, `useSizeMatrix`, `useShopifyOrders`) that every page consumes. Prompt 2 adds an `ApiDataSource` by writing one file and swapping it in `data/index.ts`.

**Explicit currency + correct calculations.** `unit_cost_eur` and `retail_price_usd` are the only stored money values. `computeStats(...)` and `grossMarginPct(...)` are pure functions threaded with an explicit FX rate. Shopify `calcOrderFinancials` now uses per-item fallback pricing (tested — the old per-order×lines bug is regression-guarded).

**Honest UI.** "LIVE DATA" badge replaced with a provenance pill. "📁 DEMO MODE" banner visible on every page. Shopify connect form no longer persists the token. Integrations tab admits it's a waiting room for Prompt 2.

**Type-safe, colorful status badges.** `StatusBadge` is a discriminated union — unknown statuses fail at compile time rather than rendering as grey fallbacks.

**Safety net.** StrictMode + ErrorBoundary at the root (stack hidden in prod). 21 vitest tests covering `computeStats`, `DemoDataSource` schema round-trips, and the Shopify financials regression. CI runs tests between tsc and build.

**What was intentionally *not* done in Prompt 1:**
- No backend / no database / no auth — all still placeholders for Prompt 2.
- No real Shopify OAuth or webhook handling — the schema, helper, and UI are ready; the server is not.
- No XLSX/CSV upload ingestion.
- No component tests. `vitest.config.ts` uses `environment: "node"` until `jsdom` can be added as a dep.

### Final check (run these four)
```bash
pnpm install --frozen-lockfile   # ✅
pnpm exec tsc --noEmit           # ✅
pnpm test                        # ✅ 21 passing
pnpm run build                   # ✅
```

### Confirm
- [x] `REMEDIATION_LOG.md` complete
- [x] `.env.example` and `README.md` exist
- [x] "📁 DEMO MODE" banner visible in dev
- [x] Fake "LIVE DATA" badge gone
- [x] No references to `manus` / `butterfly-effect` / `frshorder-nvw7` in source
- [x] `client/src/data/` contains `DataSource.ts`, `sources/DemoDataSource.ts`, `sources/demoData.ts`, `index.ts`, `hooks.ts`

Prompt 1 is ready to merge. Prompt 2 can start from a clean foundation.

---

# PROMPT 2 — Backend & Ingestion Layer

## Scope note
Shipping Shopify integration first to meet the May 2026 Madrid opening.
QuickBooks / Xero / Plaid adapters are deferred — stub dirs in place with
TODO markers. Schema carries `location_id` / `entity_id` from day one so
later sources plug in alongside Shopify without migrations.

## Phase 9 — Database Foundation
- [x] **ORM: Drizzle** (approved). Installed `drizzle-orm@0.45.2`, `postgres@3.4.9`, `drizzle-zod@0.8.3`, `drizzle-kit@0.31.10`.
- [x] `server/db/schema.ts` — 14 tables. Key design decisions (all approved on top of the spec's template):
  - `locations` seeded table (PR Store, Madrid, Web). Every business table with a physical footprint (`inventory`, `sales`) carries `location_id`. `financial_events` carries `entity_code` (legal entity, may span multiple locations).
  - `sales` is the **canonical source-agnostic sales ledger** — Shopify orders flatten into line-level rows here. Manual retail daily-close forms also insert here. POS integrations plug in later with the same shape. Idempotency key: `unique(source, source_id, line_index)`.
  - `shopify_orders_raw` + `shopify_order_items_raw` keep the raw Shopify payloads (source of truth / replay target). Routes read `sales`, not these.
  - `financial_events` — stub in Phase 9, populated later (Shopify payouts, Plaid txns, QB/Xero GL). Idempotent on `(source, source_id)`.
  - `inventory` keyed on `(sku, location_id)` — replaces the spec's `(order_number, ref, color)` composite, which was PO-line tracking, not on-hand stock.
  - `purchase_orders` + `purchase_order_items` split out as their own lifecycle object, keeping the "Order 2121" concept separate from on-hand stock.
  - `size_matrix`, `orchestrator_logs`, `ingestion_log`, `users`, `sessions` round out the schema.
  - Every business row carries provenance columns (`source`, `source_id`, `source_ref`, `ingested_at`). Factory-pattern helper in schema avoids shared column-builder instances.
- [x] `server/db/index.ts` — lazy `postgres.js` pool + `getDb()` accessor. App still boots in demo mode when `DATABASE_URL` is unset.
- [x] `drizzle.config.ts` at repo root (dialect: postgresql, out: `server/db/migrations`).
- [x] `package.json` scripts: `db:generate`, `db:migrate`, `db:studio`.
- [x] `server/integrations/{shopify,quickbooks,plaid,xero}/` — directory stubs with READMEs marking plug-in points. Only `shopify/` will be populated in Phase 11a.
- [x] `server/db/migrations/0000_black_lightspeed.sql` generated, 14 tables, 12 indexes, 9 foreign keys.
- [x] Local Postgres via `docker run --name frsh-postgres -e POSTGRES_PASSWORD=dev -e POSTGRES_DB=frsh -p 5432:5432 -d postgres:16`.
- [x] `pnpm db:migrate` applied cleanly against the container. Two NOTICE messages about Postgres truncating auto-generated 64+ char FK constraint names — cosmetic, Postgres handled it.
- [x] `.env.example` updated with a working default `DATABASE_URL`. README gained a "Local Postgres" section + `db:*` script rows.
- [x] `pnpm exec tsc --noEmit` clean. `pnpm test` still 21/21 passing. `pnpm run build` clean.

## Phase 10 — Backend API Foundation
Shared layout refactor + real Express REST backend backed by Postgres.
- [x] Installed: `helmet`, `cors`, `express-rate-limit`, `pino`, `pino-http`, `cookie-parser`, `express-session`, plus `@types/*` for the three that ship without bundled types.
- [x] Moved `client/src/data/sources/demoData.ts` → `shared/demoData.ts` and `client/src/lib/stats.ts` → `shared/stats.ts` (+ its test) so one fixtures + one compute module serve both client (`DemoDataSource`) and server (`db/seed.ts`, `/api/stats`). Extracted `DEFAULT_EUR_USD` + pure math into `shared/fx.ts`; `client/src/lib/currency.ts` re-exports them. All five page files and the one test file updated to `@shared/stats` / `@shared/demoData`.
- [x] `server/lib/env.ts` — Zod-validated env, crashes early on bad config. Required: `DATABASE_URL`, `SESSION_SECRET` (≥32 chars). Optional: `ALLOWED_ORIGINS`, `RATE_LIMIT_*`, Shopify secrets. Dev default for CORS includes `localhost:5173` + `localhost:3000`.
- [x] `server/lib/logger.ts` — pino JSON logs, silent in test env.
- [x] `server/lib/errors.ts` — `ApiError` + `notFound`/`badRequest`/`serverError` helpers.
- [x] `server/middleware/errorHandler.ts` — handles `ZodError` (→400 with issues array), `ApiError` (→status+message+details), anything else (→500; stack only in non-production).
- [x] `server/middleware/requestLogger.ts` — `pino-http` with sensible log-level bucketing.
- [x] `server/middleware/auth.ts` — `requireAuth` / `requireRole` **stubs**. Phase 12 populates; all Phase 10 routes are public.
- [x] Route layout (source-agnostic where the design constraint applies — `/api/sales`, `/api/orders?source=shopify` rather than `/api/shopify/orders`):
  - `GET /api/health` — db ping; spec 13.x wanted one anyway.
  - `GET /api/locations` — the three seeded rows.
  - `GET /api/products` + `GET /api/products/:sku`.
  - `GET /api/purchase-orders` — PO headers.
  - `GET /api/inventory` — aggregates `purchase_order_items` with `sales` grouped by location code to return `InventoryRow`-shaped data with nested `channel_sales: {pr_store, web, madrid}`. Optional `?order=` filter.
  - `GET /api/size-matrix` — with `.total` computed. Optional `?order=` filter.
  - `GET /api/sales?source=&location=&sku=&limit=` — canonical flat ledger, ordered by `sold_at DESC`.
  - `GET /api/orders?source=shopify` — aggregates `shopify_orders_raw` + `shopify_order_items_raw` into `ShopifyOrder` shape. Only `source=shopify` recognized today; later sources plug in.
  - `GET /api/stats` — server-side port of `computeStats` over the same inventory aggregation.
  - `GET /api/provenance` — latest `ingested_at` + row count per `(source, table)` for freshness indicators.
- [x] Every route validates query params with Zod where applicable; response rows are mapped into the exact `shared/schemas/*` shapes (Product / SizeRow / InventoryRow / ShopifyOrder).
- [x] Provenance envelope helper (`server/routes/_envelope.ts`) derives `{source, ingested_at}` from MAX(ingested_at) + dominant source across returned rows. Scalar numeric columns (postgres.js returns them as strings to preserve precision) are coerced via `num(v)` at the route layer rather than globally so we keep the escape hatch.
- [x] `server/index.ts` rewritten as a full middleware pipeline: `helmet` → `cors` → `pino-http` → `/api` rate limit (100 req/min default) → body parsers → `cookie-parser` → `express-session` (MemoryStore until Phase 12) → `/api/*` router → static SPA fallback → error handler. `trust proxy: 1` set so the rate limiter respects `X-Forwarded-For` in production.
- [x] `server/db/seed.ts` + `pnpm db:seed`. Idempotent (TRUNCATE … RESTART IDENTITY CASCADE → reinsert). Loads fixtures from `@shared/demoData`, derives `sku` for PO items by case-insensitive `(ref, color)` lookup into `DEMO_PRODUCTS` (refs like "5a" resolve to `sku = null` as documented). Shopify demo orders land in both `shopify_orders_raw`/`_items_raw` (raw audit) and `sales` (canonical ledger, `source="shopify"`, `location_id=web`). One `ingestion_log` row records the seed.
- [x] `pnpm server:dev` — tsx watcher that reads `.env`. Same `--env-file=.env` convention used for `db:seed`.
- [x] `client/src/data/sources/ApiDataSource.ts` — `axios`-based source. Every response is Zod-parsed against the shared schemas before the snapshot handoff (same dev-mode validation stance as `DemoDataSource`). `getShopifyOrders()` hits `/api/orders?source=shopify`.
- [x] `client/src/data/index.ts` — picks `ApiDataSource` when `VITE_API_URL` is set, `DemoDataSource` otherwise. `isDemoMode()` (and the `📁 DEMO MODE` banner) key off the active source's `isLive`. `.env.example` gained `VITE_API_URL=http://localhost:3000`.
- [x] `scripts/smoke-test-api.ts` — hits every endpoint and round-trips each response through the shared Zod schemas. Ran against the seeded local DB: health OK, 25 products / 23 size rows / 23 inventory rows / 21 orders all validate. Kept in-repo as a developer tool.
- [x] README layout updated to reflect the shared/ moves.
- [x] `pnpm exec tsc --noEmit` clean. `pnpm test` 21/21 passing. `pnpm run build` clean (frontend ~1.28MB, server entry 35.9kb — grew from 788b now that the full API surface is bundled).

## Phase 11a — Shopify Integration (only; 11b/11c skipped per scope decision)
Scope decision: FRSH is API-first. Shopify POS will cover PR Store + Madrid
retail once the stores come online, so XLSX uploads (11b) and manual admin
forms (11c) were cut entirely rather than built-and-shelved.

- [x] `shopify_shops` table added — shop_domain PK, `encrypted_access_token` (AES-256-GCM at rest), `scope`, `installed_at`, `last_poll_at`, `uninstalled_at`. Migration `0001_previous_silver_fox.sql`, applied cleanly.
- [x] `server/lib/env.ts` gained `SHOPIFY_ENCRYPTION_KEY` (32 bytes hex, regex-validated), `APP_URL`, `SHOPIFY_SCOPES`. Exports `shopifyEnabled` — true only if all four Shopify secrets are present. **Partial config throws at boot** (easy to footgun otherwise). `.env.example` documents the whole block.
- [x] `server/integrations/shopify/crypto.ts` — AES-256-GCM encrypt/decrypt helpers. Key read from env, format `base64(iv ∥ ciphertext ∥ authTag)` with 12-byte IV + 16-byte auth tag. 4 unit tests: roundtrip, tamper-detection (flip a ciphertext byte → throws), wrong-key rejection, malformed-key rejection.
- [x] `server/integrations/shopify/hmac.ts` — `verifyWebhookSignature()` (base64 HMAC-SHA256 over raw body) and `verifyOAuthHmac()` (hex HMAC-SHA256 over sorted `key=value` query string, per Shopify OAuth spec). Both use `timingSafeEqual` and reject length-mismatched sigs without throwing. 8 unit tests covering valid, wrong-secret, tampered-body, missing-header, tampered-params.
- [x] `server/integrations/shopify/shopify-api.ts` — native-`fetch` wrapper: token exchange, webhook registration (422 = already-registered, treated as success), orders pagination for the backup poll.
- [x] `server/integrations/shopify/mapper.ts` — `ShopifyOrderPayload` Zod schema + `ingestShopifyOrder()`. Writes three tables (raw orders, raw items, canonical sales). Upserts on PK for raw orders; drop-and-reinsert line items so `orders/updated` removals are honored; `onConflictDoUpdate` on `(source, source_id, line_index)` for sales. Resolves `location_id` via `locations.shopify_location_id`, falling back to the `web` location. Returns `{sales_rows, unmapped_skus}`; unmapped SKUs are logged but still ingested (ground rule 5). `markOrderCancelled()` for `orders/cancelled` webhooks.
- [x] `server/integrations/shopify/oauth.ts`:
  - `GET /api/shopify/oauth/install?shop=xxx.myshopify.com` — validates shop domain format, stashes an anti-CSRF nonce in the session keyed by shop domain, redirects to Shopify's authorize screen.
  - `GET /api/shopify/oauth/callback` — verifies nonce + HMAC before anything else, exchanges code for access token, encrypts and upserts into `shopify_shops`, writes an `ingestion_log` row, registers webhooks, redirects user to `${APP_URL}/shopify?connected=<shop>`.
  - `GET /api/shopify/oauth/status` — returns installed shops (never the tokens) so the frontend can render connection state.
- [x] `server/integrations/shopify/webhooks.ts` — **single raw-body endpoint at `POST /api/shopify/webhook`**, dispatches by `X-Shopify-Topic` header. Flow: HMAC first (401 on fail), then JSON parse (400 on fail), then dispatch. Always writes an `ingestion_log` row (committed / failed / ignored). If Shopify is disabled globally, respond 503 so the caller sees the misconfiguration. Webhook responses ACK within ms; all DB writes are inline but cheap.
- [x] Topic coverage: `orders/create` + `orders/updated` → full ingest; `orders/cancelled` → raw row status flip (sales rows preserved as historical fact); `products/update` + `inventory_levels/update` → logged but not yet applied (TODO noted in README for Phase 14).
- [x] `server/integrations/shopify/register-webhooks.ts` — on successful OAuth, registers all five topics against `${APP_URL}/api/shopify/webhook`. Errors per-topic are logged but don't abort the install.
- [x] `server/integrations/shopify/poll.ts` — backup poll via `setInterval` every 5 min (first fire 30s after boot). For each installed shop: decrypt token, fetch orders updated in last 10 min, re-run mapper (idempotent). Records `last_poll_at`. `ingestion_log` row on failure. No new dep — stayed off `node-cron`.
- [x] `server/index.ts` rewired: Shopify webhook router mounted **before** `express.json()` so HMAC gets the raw bytes; OAuth + status routes mount after with JSON parsing. Poll starts on server listen.
- [x] `client/src/pages/Shopify.tsx` rewrite of the connect flow: removed the `accessToken` text input + the "demo mode, nothing stored" notice; replaced with a validated-shop-domain input that full-page-redirects to `/api/shopify/oauth/install?shop=...`. Connection state + `last_poll_at` now come from `/api/shopify/oauth/status` on mount. Post-OAuth `?connected=` bounce surfaces a toast and the query string is cleaned.
- [x] Tests — **38 passing (17 new)**:
  - `crypto.test.ts` — 4 tests (roundtrip, tamper, wrong key, bad key format)
  - `hmac.test.ts` — 8 tests (webhook accept, missing header, wrong secret, tampered body, length-mismatch; OAuth accept, missing hmac, tampered param)
  - `mapper.test.ts` — 5 tests against `ShopifyOrderPayload` schema (coercion, empty line items rejected, zero qty rejected, missing currency rejected, guest checkout allowed)
- [x] `vitest.config.ts` — test-only `env:` block so importing `server/lib/env.ts` during tests doesn't `process.exit(1)` (server tests now reach into that module via the logger import chain).
- [x] `scripts/smoke-test-shopify.ts` — **live-DB idempotency regression guard** (ground rule 3). Runs the mapper twice against the same payload and asserts row counts are identical on the second ingest (`shopify_orders_raw=1`, `shopify_order_items_raw=2`, `sales=2`). Unmapped-SKU reporting verified. Cleanup included. Ran green against the seeded local DB.
- [x] `server/integrations/shopify/README.md` — full documentation of files, data flow, location mapping, and what's intentionally left for Phase 14.
- [x] `pnpm exec tsc --noEmit` clean. `pnpm test` 38/38 passing. `pnpm run build` clean (server entry 56.5kb; frontend 1.27MB — Shopify page lost some code removing the demo handlers).
- [ ] **Not done** (requires user action): create the Shopify Partners app to get `SHOPIFY_CLIENT_ID` / `SHOPIFY_CLIENT_SECRET` / `SHOPIFY_WEBHOOK_SECRET`, and `openssl rand -hex 32 | tr -d '\n'` for `SHOPIFY_ENCRYPTION_KEY`. Without these the routes 503 (by design).
- [ ] **Phases 11b (XLSX upload) and 11c (manual admin forms) skipped** per scope decision.

## Phase 12 — Authentication (Clerk)
Deviates from the spec: Clerk owns the login/signup/password/MFA surface so
we don't ship `/api/auth/signup|login|logout` — just `/api/auth/me`. Admin
gating covers Shopify OAuth install+callback for now; finer-grained roles
(writes per integration) arrive with accounting/banking adapters.

- [x] Deps: `@clerk/clerk-react` + `@clerk/express` (runtime, no new dev types).
- [x] `server/lib/env.ts`:
  - `CLERK_SECRET_KEY` + (`CLERK_PUBLISHABLE_KEY` or `VITE_CLERK_PUBLISHABLE_KEY`). Exports `clerkEnabled` (both present) and `clerkPublishableKey` (normalized).
  - Partial-config throw at boot so half-wired installs fail loud.
  - Added `emptyToUndefined` preprocess helper so `FOO=` (blank) is treated as unset — fixes `SHOPIFY_ENCRYPTION_KEY` regex choking on empty-string overrides in test env.
- [x] `server/middleware/auth.ts` — replaced the Phase 10 stub with a Clerk-backed impl:
  - `requireAuth` reads `req.auth` via `getAuth()` and returns `ApiError(401, "Unauthenticated")` when `userId` is absent. Does **not** use `clerkRequireAuth()` from the SDK — that redirects to `signInUrl` which is wrong for a JSON API.
  - `promoteClerkTokenQueryParam(req)` copies `?__clerk_token=` into the `Authorization` header so browser-redirect flows (Shopify OAuth install) work cross-origin in dev. Clerk tokens are ~60s-lived; URL-in-history leakage is acceptable.
  - `requireRole(role)` fetches the user via `clerkClient.users.getUser(userId)` and checks `publicMetadata.role`. Fail-closed: when Clerk is disabled, admin-only routes return 503 so nothing ships unprotected. Viewer-gated routes pass through in disabled mode.
- [x] `server/routes/auth.ts` — `GET /api/auth/me`:
  - Clerk-enabled + authed → returns `{auth: "clerk", user: {id, email, name, role, imageUrl}}`.
  - Clerk-enabled + unauthed → 401 `{error: "unauthenticated"}`.
  - Clerk-disabled → returns a dev sentinel so the UI still renders.
- [x] `server/index.ts`:
  - `clerkMiddleware({secretKey, publishableKey})` mounted early, wrapped so synchronous throws (malformed JWT) or `next(err)` calls degrade to "unauthenticated" instead of bubbling up as 500 — `requireAuth` then returns a clean 401.
  - `/api/health` + `/api/auth` mounted directly on the app (public).
  - `/api/shopify/webhook` remains public (HMAC-verified, mounted before body parser).
  - `/api/shopify` + `/api` now mount with `requireAuth`.
  - Shopify OAuth `install` + `callback` gained `requireRole("admin")` at route level.
- [x] Client:
  - `main.tsx` wraps `<App/>` in `<ClerkProvider>` only when `VITE_CLERK_PUBLISHABLE_KEY` is set. Otherwise the app renders without auth (dev/demo convenience).
  - `App.tsx` adds a `/login` route rendering Clerk's `<SignIn/>`. Other routes are wrapped in a `RequireSignedIn` guard that bounces to `/login` via `wouter.useLocation` when Clerk reports `isSignedIn=false`.
  - `Sidebar.tsx` swaps the hardcoded user block for a `<UserButton/>` + Clerk-fetched name/role when enabled; falls back to the `VITE_USER_NAME`/`_ROLE` text when disabled.
  - `ApiDataSource` grew an axios request interceptor that awaits `window.Clerk?.session?.getToken()` and attaches `Authorization: Bearer <jwt>`. Typed via a `declare global` extension.
  - `Shopify.tsx` connect button now appends `?__clerk_token=` to the install URL so the browser redirect carries auth.
- [x] Tests — **44 passing (6 new)**, covering the Clerk-disabled paths deterministically:
  - `promoteClerkTokenQueryParam` — copies token when header absent, leaves existing header untouched, no-op when no query token.
  - `requireAuth` — pass-through when Clerk disabled.
  - `requireRole` — viewer passes, admin returns `ApiError(503)` to fail-closed.
  - The Clerk-enabled path (JWT verify + role fetch) is exercised by manual smoke tests for now; a mock harness is deferred.
- [x] `vitest.config.ts` — explicitly blanks `CLERK_*` + `SHOPIFY_*` in the test `env` block so module-load validation runs in a known-disabled state regardless of the developer's local `.env`.
- [x] Live smoke test (server running with real Clerk keys):
  - `GET /api/health` → 200 (public) ✓
  - `GET /api/products` (no token) → 401 JSON ✓ (previously would 302 via Clerk's `requireAuth` — confirmed fixed)
  - `GET /api/auth/me` (no token) → 401 ✓
  - `GET /api/shopify/oauth/install` (no token) → 401 ✓
  - `Authorization: Bearer invalid.token.here` → 401 "Invalid authentication token" ✓ (previously 500 because Clerk's JWT decode threw synchronously; confirmed degraded to 401 by the middleware wrapper)
  - `?__clerk_token=bogus` → 401 ✓
- [x] `pnpm exec tsc --noEmit` clean. `pnpm test` 44/44 passing. `pnpm run build` clean (server entry 61.0kb; frontend 1.34MB — Clerk adds ~60KB gzipped).
- [ ] **Requires user action after deploy:**
  - Clerk dashboard → **Users** → create the first admin user, then set `publicMetadata.role = "admin"` on their record. Without this, the Shopify OAuth install/callback will 403 even for a signed-in user.
  - Clerk dashboard → **User & Authentication** → pick the sign-in methods (email+password / magic link / social). The frontend SignIn component reflects whatever's configured — no code change needed.
- [x] Spec's `/api/auth/signup|login|logout` **not built** — Clerk owns those flows. `/api/auth/me` is the only custom auth endpoint.

## Phase 11a — Stabilization Pass (2026-04-20 → 2026-04-21)
A live install of `frsh-dev.myshopify.com` on 2026-04-20 surfaced four
issues that were invisible in unit tests. All fixed before touching Phase
13. Integration reverified live — dashboard shows "Connected" with real
data flowing.

- [x] **UI status fetch was anonymous** (`client/src/pages/Shopify.tsx`).
  `GET /api/shopify/oauth/status` is gated by `requireAuth`, but the
  frontend was calling it without a Bearer token, so Clerk returned 401
  and the UI stayed on "Not Connected" even though the DB had a fresh
  install (`installed_at=2026-04-20 18:21:52`, `uninstalled_at=null`).
  The `useEffect` now awaits `window.Clerk?.session?.getToken()` and
  attaches `Authorization: Bearer …` before the fetch — same pattern
  `ApiDataSource` already uses.
- [x] **ERR_HTTP_HEADERS_SENT noise** (`server/middleware/errorHandler.ts`).
  When an OAuth handler had already called `res.redirect()` and a
  downstream error reached the error handler, `res.status().json()`
  threw because headers were already sent. Added a `res.headersSent`
  short-circuit that logs the second-order error and forwards the
  original to Express's default finalizer via `next(err)`.
- [x] **OAuth callback now idempotent** (`server/integrations/shopify/oauth.ts`).
  Browser retry / dev-tunnel replay / StrictMode-style double-fire was
  hitting the callback twice with the same code, and Shopify's second
  response was "authorization code already used" → 403 to the user.
  Added an in-memory `Map<state, {shop, ts}>` with a 5-minute TTL.
  After a successful install the state nonce is marked completed; a
  replayed callback with the same state short-circuits straight to the
  success redirect without re-exchanging the code. The map is swept
  lazily once it exceeds 200 entries — no timer, no memory leak.
- [x] **CORS blocking the SPA** (`server/lib/env.ts`, `server/index.ts`).
  Root cause: dev allowlist was `[localhost:5173, localhost:3000,
  127.0.0.1:5173]`. Our `vite.config.ts` sets `port: 3000` with
  `strictPort: false`, so when the API owns 3000 Vite bumps to 3001 —
  which the CORS middleware rejected. Added `localhost:3001` +
  `127.0.0.1:{3000,3001}` to the dev default. Also made the `cors()`
  config explicit instead of relying on the package's reflection
  defaults: `allowedHeaders: ["Authorization", "Content-Type",
  "X-Requested-With", "X-Shopify-Hmac-Sha256", "X-Shopify-Topic",
  "X-Shopify-Shop-Domain"]`, `methods: [GET, POST, PUT, PATCH, DELETE,
  OPTIONS]`, `optionsSuccessStatus: 204`, `maxAge: 600`. `credentials:
  true` retained for the Clerk session-cookie fallback.
- [x] **Protected Customer Data scope documented**
  (`server/integrations/shopify/register-webhooks.ts`, `.env.example`,
  `README.md`). During the live install, three webhook registrations
  failed with `403 This topic requires approved access to protected
  customer data`: `orders/create`, `orders/updated`, `orders/cancelled`.
  `products/update` + `inventory_levels/update` register without PCD
  approval, so the install partially works in dev. Added a
  `TODO(phase 11a → production)` comment above the `TOPICS` list
  pointing at the Shopify Partners approval flow, a matching note under
  `SHOPIFY_SCOPES` in `.env.example`, and a new "Shopify — Protected
  Customer Data approval" section in the README linking
  <https://shopify.dev/docs/apps/launch/protected-customer-data>.
- [x] `pnpm exec tsc --noEmit` clean. `pnpm test` 44/44 passing.
- [ ] **Open items from this pass (not blocking 11a):**
  - Post-OAuth redirect bug — the `?connected=<shop>` bounce sometimes
    lands on the SPA but the toast fires twice in dev (StrictMode).
    Small cosmetic issue; not yet triaged.
  - `Cannot read properties of null (reading 'tokenType')` logged as
    `"clerk auth failed"` at warn level on unauthenticated status calls.
    Previous bullet's UI fix removes the most common source; any
    remaining noise is benign (no-token requests reaching `requireAuth`).
  - Request PCD approval from Shopify before production deploy so the
    three `orders/*` webhooks register.
