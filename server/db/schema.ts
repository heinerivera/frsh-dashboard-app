import {
  pgTable,
  text,
  integer,
  numeric,
  timestamp,
  boolean,
  jsonb,
  uuid,
  primaryKey,
  uniqueIndex,
  index,
} from "drizzle-orm/pg-core";

// Provenance columns reused across business tables. Factory form so each
// pgTable() call gets fresh column builders — sharing a single object would
// bind the same builder instance to multiple tables.
const provenance = () => ({
  source: text("source").notNull(),
  source_id: text("source_id"),
  source_ref: text("source_ref"),
  ingested_at: timestamp("ingested_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

// ---------------------------------------------------------------------------
// locations — PR Store, Madrid, Web. Seeded in Phase 10.
// Multi-entity from day one per design note; only Web has real data at launch.
// ---------------------------------------------------------------------------
export const locations = pgTable("locations", {
  id: uuid("id").primaryKey().defaultRandom(),
  code: text("code").notNull().unique(),
  name: text("name").notNull(),
  type: text("type").notNull(),
  currency: text("currency").notNull(),
  timezone: text("timezone").notNull(),
  entity_code: text("entity_code").notNull(),
  shopify_location_id: text("shopify_location_id"),
  active: boolean("active").notNull().default(true),
  created_at: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

// ---------------------------------------------------------------------------
// products — global catalog. Mirrors shared/schemas/product.ts.
// ---------------------------------------------------------------------------
export const products = pgTable(
  "products",
  {
    sku: text("sku").primaryKey(),
    ref: integer("ref").notNull(),
    name: text("name").notNull(),
    category: text("category").notNull(),
    color: text("color").notNull(),
    material: text("material").notNull(),
    unit_cost_eur: numeric("unit_cost_eur", { precision: 10, scale: 2 }).notNull(),
    retail_price_usd: numeric("retail_price_usd", {
      precision: 10,
      scale: 2,
    }).notNull(),
    season: text("season").notNull(),
    launch_date: text("launch_date").notNull(),
    lifecycle: text("lifecycle").notNull(),
    notes: text("notes").notNull().default(""),
    ...provenance(),
    updated_at: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [uniqueIndex("products_ref_color_idx").on(t.ref, t.color)],
);

// ---------------------------------------------------------------------------
// purchase_orders — PO header (the "Order 2121" concept).
// ---------------------------------------------------------------------------
export const purchase_orders = pgTable("purchase_orders", {
  order_number: integer("order_number").primaryKey(),
  supplier: text("supplier"),
  order_date: text("order_date"),
  ship_date: text("ship_date"),
  status: text("status").notNull(),
  notes: text("notes"),
  ...provenance(),
  updated_at: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

// ---------------------------------------------------------------------------
// purchase_order_items — PO line items. Mirrors InventoryRow minus the old
// nested channel_sales (those now live in `sales` per location).
// ---------------------------------------------------------------------------
export const purchase_order_items = pgTable(
  "purchase_order_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    order_number: integer("order_number")
      .notNull()
      .references(() => purchase_orders.order_number, { onDelete: "cascade" }),
    sku: text("sku").references(() => products.sku),
    ref: text("ref").notNull(),
    color: text("color").notNull(),
    product_name: text("product_name").notNull(),
    ordered_qty: integer("ordered_qty").notNull().default(0),
    received_qty: integer("received_qty").notNull().default(0),
    seeded_qty: integer("seeded_qty").notNull().default(0),
    faulty_qty: integer("faulty_qty").notNull().default(0),
    claim_status: text("claim_status"),
    status: text("status").notNull(),
    ...provenance(),
    updated_at: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    uniqueIndex("po_items_order_ref_color_idx").on(t.order_number, t.ref, t.color),
  ],
);

// ---------------------------------------------------------------------------
// size_matrix — size breakdown per PO line. Mirrors SizeRow.
// ---------------------------------------------------------------------------
export const size_matrix = pgTable(
  "size_matrix",
  {
    order_number: integer("order_number")
      .notNull()
      .references(() => purchase_orders.order_number, { onDelete: "cascade" }),
    ref: integer("ref").notNull(),
    color: text("color").notNull(),
    xs: integer("xs").notNull().default(0),
    s: integer("s").notNull().default(0),
    m: integer("m").notNull().default(0),
    l: integer("l").notNull().default(0),
    xl: integer("xl").notNull().default(0),
    xxl: integer("xxl").notNull().default(0),
    status: text("status"),
    ship_date: text("ship_date"),
    ...provenance(),
    updated_at: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.order_number, t.ref, t.color] })],
);

// ---------------------------------------------------------------------------
// inventory — on-hand stock per (sku, location). Drives the multi-entity
// story: same SKU can sit in PR Store, Madrid, and Web simultaneously.
// ---------------------------------------------------------------------------
export const inventory = pgTable(
  "inventory",
  {
    sku: text("sku").notNull().references(() => products.sku),
    location_id: uuid("location_id")
      .notNull()
      .references(() => locations.id),
    quantity: integer("quantity").notNull().default(0),
    health: text("health"),
    ...provenance(),
    updated_at: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.sku, t.location_id] })],
);

// ---------------------------------------------------------------------------
// sales — canonical source-agnostic sales ledger. Shopify orders flatten
// into rows here (one row per line item). Manual retail daily-close forms
// insert here. POS integrations (square, lightspeed) later plug in the same
// shape. Phase 10 routes read this table, not shopify_orders_raw.
// ---------------------------------------------------------------------------
export const sales = pgTable(
  "sales",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    location_id: uuid("location_id")
      .notNull()
      .references(() => locations.id),
    sku: text("sku").references(() => products.sku),
    sold_at: timestamp("sold_at", { withTimezone: true }).notNull(),
    quantity: integer("quantity").notNull(),
    unit_price: numeric("unit_price", { precision: 10, scale: 2 }).notNull(),
    currency: text("currency").notNull(),
    order_ref: text("order_ref"),
    customer: text("customer"),
    line_index: integer("line_index"),
    ...provenance(),
  },
  (t) => [
    uniqueIndex("sales_source_line_idx").on(t.source, t.source_id, t.line_index),
    index("sales_sold_at_idx").on(t.sold_at),
    index("sales_location_idx").on(t.location_id),
    index("sales_sku_idx").on(t.sku),
  ],
);

// ---------------------------------------------------------------------------
// financial_events — stub in Phase 9. Will hold Shopify payouts + fees
// (Phase 11a), then Plaid bank transactions and QuickBooks/Xero GL entries
// in later phases. Entity-scoped rather than location-scoped because
// accounting happens at the legal-entity level (one entity may span
// multiple locations in the same country).
// ---------------------------------------------------------------------------
export const financial_events = pgTable(
  "financial_events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    entity_code: text("entity_code").notNull(),
    location_id: uuid("location_id").references(() => locations.id),
    event_type: text("event_type").notNull(),
    amount: numeric("amount", { precision: 12, scale: 2 }).notNull(),
    currency: text("currency").notNull(),
    occurred_at: timestamp("occurred_at", { withTimezone: true }).notNull(),
    external_ref: text("external_ref"),
    memo: text("memo"),
    ...provenance(),
  },
  (t) => [
    uniqueIndex("finevents_source_idx").on(t.source, t.source_id),
    index("finevents_occurred_idx").on(t.occurred_at),
    index("finevents_entity_idx").on(t.entity_code),
  ],
);

// ---------------------------------------------------------------------------
// shopify_orders_raw — raw Shopify webhook/API payloads. Source of truth.
// sales rows are derived from here during ingestion so we can replay them.
// ---------------------------------------------------------------------------
export const shopify_orders_raw = pgTable("shopify_orders_raw", {
  shopify_order_id: text("shopify_order_id").primaryKey(),
  shop_domain: text("shop_domain").notNull(),
  number: text("number"),
  customer: text("customer"),
  ordered_at: timestamp("ordered_at", { withTimezone: true }),
  total: numeric("total", { precision: 10, scale: 2 }),
  currency: text("currency"),
  status: text("status"),
  payment_status: text("payment_status"),
  shopify_location_id: text("shopify_location_id"),
  payload: jsonb("payload").notNull(),
  webhook_topic: text("webhook_topic"),
  received_at: timestamp("received_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updated_at: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

// ---------------------------------------------------------------------------
// shopify_order_items_raw — flattened line items for fast joins without
// jsonb unnesting. Derived from shopify_orders_raw.payload.
// ---------------------------------------------------------------------------
export const shopify_order_items_raw = pgTable(
  "shopify_order_items_raw",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    shopify_order_id: text("shopify_order_id")
      .notNull()
      .references(() => shopify_orders_raw.shopify_order_id, {
        onDelete: "cascade",
      }),
    line_id: text("line_id").notNull(),
    sku: text("sku"),
    qty: integer("qty").notNull(),
    price: numeric("price", { precision: 10, scale: 2 }).notNull(),
    currency: text("currency"),
  },
  (t) => [
    uniqueIndex("shopify_items_order_line_idx").on(t.shopify_order_id, t.line_id),
  ],
);

// ---------------------------------------------------------------------------
// orchestrator_logs — user-facing operational log feed.
// ---------------------------------------------------------------------------
export const orchestrator_logs = pgTable(
  "orchestrator_logs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    timestamp: timestamp("timestamp", { withTimezone: true })
      .notNull()
      .defaultNow(),
    type: text("type").notNull(),
    message: text("message").notNull(),
    details: jsonb("details"),
  },
  (t) => [index("logs_timestamp_idx").on(t.timestamp)],
);

// ---------------------------------------------------------------------------
// ingestion_log — every ingestion attempt. Required by ground rule 4.
// Populated by webhook handlers, upload endpoints, manual forms.
// ---------------------------------------------------------------------------
export const ingestion_log = pgTable(
  "ingestion_log",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    source: text("source").notNull(),
    event_type: text("event_type").notNull(),
    source_ref: text("source_ref"),
    status: text("status").notNull(),
    row_count: integer("row_count"),
    bytes: integer("bytes"),
    actor: text("actor"),
    error: text("error"),
    metadata: jsonb("metadata"),
    started_at: timestamp("started_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    completed_at: timestamp("completed_at", { withTimezone: true }),
  },
  (t) => [
    index("ingestion_log_status_idx").on(t.status),
    index("ingestion_log_started_idx").on(t.started_at),
  ],
);

// ---------------------------------------------------------------------------
// shopify_shops — persistent install state for Shopify OAuth.
// Access tokens are stored AES-256-GCM encrypted; key lives in env only.
// ---------------------------------------------------------------------------
export const shopify_shops = pgTable("shopify_shops", {
  shop_domain: text("shop_domain").primaryKey(),
  encrypted_access_token: text("encrypted_access_token").notNull(),
  scope: text("scope").notNull(),
  installed_at: timestamp("installed_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  last_poll_at: timestamp("last_poll_at", { withTimezone: true }),
  uninstalled_at: timestamp("uninstalled_at", { withTimezone: true }),
});

// ---------------------------------------------------------------------------
// users, sessions — skeleton tables for Phase 12. Empty in Phase 9.
// ---------------------------------------------------------------------------
export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  password_hash: text("password_hash"),
  role: text("role").notNull().default("viewer"),
  created_at: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const sessions = pgTable(
  "sessions",
  {
    id: text("id").primaryKey(),
    user_id: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expires_at: timestamp("expires_at", { withTimezone: true }).notNull(),
    data: jsonb("data"),
    created_at: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("sessions_user_idx").on(t.user_id),
    index("sessions_expires_idx").on(t.expires_at),
  ],
);
