# server/integrations/

Each subdirectory is a dedicated adapter for one external data source.

Adapters are **pluggable**: they ingest into the shared tables (`sales`,
`inventory`, `financial_events`, etc.) using the source-agnostic schema,
and the rest of the app is unaware of which adapter produced a row beyond
the `provenance.source` column.

| Directory      | Status                        | Populates                      |
|----------------|-------------------------------|--------------------------------|
| `shopify/`     | Phase 11a — in progress       | `sales`, `shopify_orders_raw`, later `financial_events` (payouts) |
| `quickbooks/`  | Later phase — placeholder     | `financial_events` (GL entries) |
| `plaid/`       | Later phase — placeholder     | `financial_events` (bank txns)  |
| `xero/`        | Later phase — placeholder     | `financial_events` (GL entries) |

All writes into business tables must:

1. Stamp provenance (`source`, `source_id`, `source_ref`, `ingested_at`).
2. Be idempotent — replaying a webhook or rerunning a poll must not duplicate rows.
3. Write an `ingestion_log` row for the attempt (success or failure).
4. Fail loud: validation errors are logged + alerted, not swallowed.

See each subdirectory's README for plug-in specifics.
