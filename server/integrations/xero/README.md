# Xero adapter

**Not implemented. Placeholder directory.**

Scope: alternative to QuickBooks for the Spain entity. FRSH Spain SL
may use Xero since Xero has better EU/Spain tax support than QBO.

## TODO when this phase lands

- OAuth via Xero's OAuth 2.0 flow.
- Webhook receiver for `Invoice`, `Payment`, `BankTransaction`.
- Mapper: Xero account type → `financial_events.event_type`.
- Entity mapping: each Xero tenant → one `entity_code`.
- Idempotency: `(source="xero", source_id=InvoiceID|PaymentID)`.

## Why deferred

Same reason as QuickBooks. Shopify-first for May 2026 Madrid opening.
