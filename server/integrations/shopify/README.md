# Shopify adapter

**Phase 11a — implemented.** Tests + live-DB smoke test passing.

## Files

| File                    | Purpose                                                                             |
|-------------------------|-------------------------------------------------------------------------------------|
| `crypto.ts`             | AES-256-GCM encrypt/decrypt of access tokens. Key from `SHOPIFY_ENCRYPTION_KEY`.    |
| `hmac.ts`               | HMAC-SHA256 verification for webhooks AND the OAuth callback query string.         |
| `shopify-api.ts`        | Thin `fetch` wrapper — token exchange, webhook registration, orders pagination.    |
| `mapper.ts`             | Validates payload with `ShopifyOrderPayload`, upserts `shopify_orders_raw` + `shopify_order_items_raw` + `sales`. Idempotent on `(source, source_id, line_index)`. |
| `oauth.ts`              | `/oauth/install`, `/oauth/callback`, `/oauth/status`. Nonce stored in session.     |
| `webhooks.ts`           | Raw-body single endpoint, dispatches by `X-Shopify-Topic` header.                  |
| `register-webhooks.ts`  | Post-install: register all 5 topics against `${APP_URL}/api/shopify/webhook`.     |
| `poll.ts`               | Every 5 min backup poll: fetch orders updated in last 10 min per shop, re-ingest. |
| `*.test.ts`             | Crypto roundtrip + tamper; HMAC signature (webhook + OAuth); payload parser.      |

## Enabling

Set all four env vars or the routes 503:

```
SHOPIFY_CLIENT_ID=
SHOPIFY_CLIENT_SECRET=
SHOPIFY_WEBHOOK_SECRET=
SHOPIFY_ENCRYPTION_KEY=       # openssl rand -hex 32
```

Plus `APP_URL` for the post-OAuth redirect destination.

## Data flow

```
Shopify webhook (HMAC-signed raw JSON)
  ↓ /api/shopify/webhook (raw-body route, mounted BEFORE express.json)
  ↓ verifyWebhookSignature()     ─fail→ 401 + ingestion_log row (status=failed)
  ↓ dispatch by X-Shopify-Topic
  ↓
  orders/create|updated → ingestShopifyOrder()
  orders/cancelled      → markOrderCancelled()
  products/update       → logged, not yet applied (TODO)
  inventory_levels/update → logged, not yet applied (TODO)
  ↓ 200 OK within 5s (Shopify SLA)
  ↓ ingestion_log row (status=committed)
```

`ingestShopifyOrder` writes to three tables:

- `shopify_orders_raw` — primary key `shopify_order_id`, full payload in jsonb
- `shopify_order_items_raw` — drop-and-reinsert per order so line removals are honored
- `sales` — one row per line item, `source='shopify'`, `location_id=web` (or resolved via `locations.shopify_location_id`)

All three are idempotent on re-ingest.

## Location mapping

Shopify POS orders carry `location_id` in the payload. We map to the FRSH
`locations` table via the `shopify_location_id` column. Web (non-POS) orders
have `location_id=null` and fall back to the seeded `web` location.

Madrid will get a POS location code wired up when its Shopify POS terminal
is registered — add a row to `locations` with the matching
`shopify_location_id` and orders route automatically.

## Not covered in Phase 11a

- Manual re-poll / replay UI (Phase 14 — "Data Freshness & Reliability").
- Product / inventory_level webhook application (logged for now).
- Uninstall webhook (`app/uninstalled`) handling — currently the `uninstalled_at`
  column is set-only, never cleared by a server-side event.
- Shopify payout ingestion into `financial_events` (scheduled for post-11a when
  the accounting adapters come online).
