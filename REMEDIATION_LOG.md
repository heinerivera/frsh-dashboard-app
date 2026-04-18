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
