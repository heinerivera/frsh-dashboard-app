# Shopify adapter

**Phase 11a owns this directory.** Phase 9 only reserves the folder.

## Planned files

- `oauth.ts` — `/oauth/install`, `/oauth/callback`, encrypted token storage
- `webhooks.ts` — HMAC verification + handlers for `orders/*`, `products/update`, `inventory_levels/update`
- `poll.ts` — 5-minute cron that pulls the last ~10 minutes of orders as a backup for missed webhooks
- `mapper.ts` — converts Shopify order payloads into `sales` rows + optional `financial_events` rows

## Data flow

```
Shopify webhook  ─► webhooks.ts ─► shopify_orders_raw (upsert by order id)
                                ├► shopify_order_items_raw (one row per line)
                                ├► sales (one row per line, idempotent on source+source_id+line_index)
                                └► ingestion_log (status, row count, errors)
```

## Location mapping

Shopify POS orders carry `location_id` in the payload. Map to our `locations`
table via `locations.shopify_location_id`. Online (web) orders with no
`location_id` map to the `web` location. Multiple physical locations may
eventually map — Madrid will get one once POS goes live.
