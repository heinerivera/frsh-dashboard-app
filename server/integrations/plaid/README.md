# Plaid adapter

**Not implemented. Placeholder directory.**

Scope: pull bank account transactions into `financial_events` so we can
reconcile Shopify payouts against actual bank deposits.

## TODO when this phase lands

- Plaid Link (client-side) to collect access tokens per bank account.
- Server stores `access_token` encrypted at rest, keyed by `entity_code`.
- `/transactions/sync` endpoint polled nightly.
- Webhook receiver for `TRANSACTIONS: SYNC_UPDATES_AVAILABLE`.
- Mapper: Plaid transaction → `financial_events` row with
  `event_type = "payment" | "fee" | "transfer"` depending on category.
- Idempotency: upsert keyed on `(source="plaid", source_id=transaction_id)`.

## Why deferred

Bank reconciliation depends on a functional sales ledger first.
Shopify + accounting data before banking.
