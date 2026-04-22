# QuickBooks adapter

**Not implemented. Placeholder directory.**

Scope: pull QuickBooks Online GL transactions into `financial_events`
(one `financial_events` row per GL txn line). Builds on the same adapter
pattern as `shopify/`.

## TODO when this phase lands

- OAuth via Intuit's OAuth 2.0 flow. Store refresh tokens encrypted at rest.
- Webhook receiver for `Invoice`, `Payment`, `Purchase`, `JournalEntry`.
- Scheduled poll as backup.
- Mapper: QuickBooks `TxnType` → `financial_events.event_type`
  (`Payment` → `payment`, `Refund` → `refund`, `Deposit` → `payout`, etc.).
- Entity mapping: each QB `realmId` → one `entity_code` in our schema.
- Idempotency: upsert keyed on `(source="quickbooks", source_id=TxnID)`.

## Why deferred

Shopify integration must ship first for the May 2026 Madrid opening.
Accounting adapters come after retail sales data is flowing.
