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
