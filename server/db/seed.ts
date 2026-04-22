// Seed the database with demo fixtures. Idempotent — truncates all tables
// then reinserts, so running `pnpm db:seed` twice leaves identical state.
//
// Source: shared/demoData.ts (same fixtures the client's DemoDataSource uses).
// Every row is stamped with source:"demo" so later real-source rows are
// distinguishable.

import { sql } from "drizzle-orm";
import { getDb, schema } from "./index";
import {
  DEMO_PRODUCTS,
  DEMO_INVENTORY,
  DEMO_SIZE_MATRIX,
  DEMO_SHOPIFY_ORDERS,
  DEMO_ORCHESTRATOR_LOGS,
} from "@shared/demoData";
import type { InventoryRow } from "@shared/schemas";

const DEMO_PROVENANCE = {
  source: "demo" as const,
  source_ref: "shared/demoData.ts",
};

const LOCATION_SEED = [
  {
    code: "pr_store",
    name: "PR Store (San Juan)",
    type: "physical",
    currency: "USD",
    timezone: "America/Puerto_Rico",
    entity_code: "FRSH_PR",
  },
  {
    code: "web",
    name: "Web (Shopify)",
    type: "ecommerce",
    currency: "USD",
    timezone: "America/Puerto_Rico",
    entity_code: "FRSH_PR",
  },
  {
    code: "madrid",
    name: "Madrid (Flagship)",
    type: "physical",
    currency: "EUR",
    timezone: "Europe/Madrid",
    entity_code: "FRSH_ES",
  },
];

// Parse the demo "Apr 16" date into an ISO timestamp, anchoring the year
// to 2026 to match the current demo data's stated season.
function parseDemoDate(d: string): Date {
  const m = d.match(/^([A-Za-z]+) (\d+)(?:-\d+)?$/);
  if (!m) return new Date("2026-04-16T12:00:00Z");
  const months: Record<string, number> = {
    Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5,
    Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11,
  };
  const mo = months[m[1]] ?? 3;
  const day = Number(m[2]);
  return new Date(Date.UTC(2026, mo, day, 12));
}

// PO line → sku lookup by (ref, color) case-insensitively
function buildProductLookup() {
  const byRefColor = new Map<string, string>();
  for (const p of DEMO_PRODUCTS) {
    byRefColor.set(`${p.ref}|${p.color.toUpperCase()}`, p.sku);
  }
  return (ref: string, color: string): string | null => {
    const n = Number(ref);
    if (!Number.isFinite(n)) return null;
    return byRefColor.get(`${n}|${color.toUpperCase()}`) ?? null;
  };
}

async function truncate(db: ReturnType<typeof getDb>) {
  // CASCADE drops dependent FKs (sessions, sales, PO items, etc.) in one shot.
  await db.execute(sql`
    TRUNCATE TABLE
      sessions, users,
      ingestion_log, orchestrator_logs,
      financial_events,
      shopify_order_items_raw, shopify_orders_raw,
      sales, inventory, size_matrix,
      purchase_order_items, purchase_orders,
      products, locations
    RESTART IDENTITY CASCADE
  `);
}

async function seed() {
  const db = getDb();
  console.log("→ truncating existing tables…");
  await truncate(db);

  // ─── locations ─────────────────────────────────────────────────────────
  console.log("→ seeding locations…");
  const locRows = await db
    .insert(schema.locations)
    .values(LOCATION_SEED)
    .returning();
  const locByCode = new Map(locRows.map((l) => [l.code, l.id]));
  const webLocationId = locByCode.get("web");
  if (!webLocationId) throw new Error("web location insert failed");

  // ─── products ──────────────────────────────────────────────────────────
  console.log(`→ seeding ${DEMO_PRODUCTS.length} products…`);
  await db
    .insert(schema.products)
    .values(
      DEMO_PRODUCTS.map((p) => ({
        sku: p.sku,
        ref: p.ref,
        name: p.name,
        category: p.category,
        color: p.color,
        material: p.material,
        unit_cost_eur: String(p.unit_cost_eur),
        retail_price_usd: String(p.retail_price_usd),
        season: p.season,
        launch_date: p.launch_date,
        lifecycle: p.lifecycle,
        notes: p.notes ?? "",
        ...DEMO_PROVENANCE,
        source_id: p.sku,
      })),
    );

  // ─── purchase_orders (grouped from DEMO_INVENTORY) ────────────────────
  const orderNumbers = Array.from(
    new Set(DEMO_INVENTORY.map((r) => r.order_number)),
  );
  console.log(`→ seeding ${orderNumbers.length} purchase_orders…`);
  await db.insert(schema.purchase_orders).values(
    orderNumbers.map((n) => ({
      order_number: n,
      supplier: "FRSH manufacturing partner",
      order_date: null,
      ship_date: null,
      status: "Awaiting Shipment",
      notes: null,
      ...DEMO_PROVENANCE,
      source_id: String(n),
    })),
  );

  // ─── purchase_order_items ──────────────────────────────────────────────
  console.log(`→ seeding ${DEMO_INVENTORY.length} purchase_order_items…`);
  const skuOf = buildProductLookup();
  await db.insert(schema.purchase_order_items).values(
    DEMO_INVENTORY.map((inv: InventoryRow) => ({
      order_number: inv.order_number,
      sku: skuOf(inv.ref, inv.color),
      ref: inv.ref,
      color: inv.color,
      product_name: inv.product_name,
      ordered_qty: inv.ordered_qty,
      received_qty: inv.received_qty,
      seeded_qty: inv.seeded_qty,
      faulty_qty: inv.faulty_qty,
      claim_status: inv.claim_status,
      status: inv.status,
      ...DEMO_PROVENANCE,
      source_id: `${inv.order_number}|${inv.ref}|${inv.color}`,
    })),
  );

  // ─── size_matrix ───────────────────────────────────────────────────────
  // Attach each size row to an existing PO (2121 for refs 1-4, 2120 for 5+).
  console.log(`→ seeding ${DEMO_SIZE_MATRIX.length} size_matrix rows…`);
  await db.insert(schema.size_matrix).values(
    DEMO_SIZE_MATRIX.map((row) => ({
      order_number: row.ref <= 4 ? 2121 : 2120,
      ref: row.ref,
      color: row.color,
      xs: row.xs,
      s: row.s,
      m: row.m,
      l: row.l,
      xl: row.xl,
      xxl: row.xxl,
      status: row.status ?? null,
      ship_date: row.ship_date,
      ...DEMO_PROVENANCE,
      source_id: `${row.ref}|${row.color}`,
    })),
  );

  // ─── shopify_orders_raw + shopify_order_items_raw ─────────────────────
  console.log(`→ seeding ${DEMO_SHOPIFY_ORDERS.length} shopify orders…`);
  const rawOrderRows = DEMO_SHOPIFY_ORDERS.map((o) => ({
    shopify_order_id: o.id,
    shop_domain: "demo.myshopify.com",
    number: o.number,
    customer: o.customer,
    ordered_at: parseDemoDate(o.date),
    total: String(o.total),
    currency: "USD",
    status: o.status,
    payment_status: o.payment,
    shopify_location_id: null,
    payload: o as unknown as Record<string, unknown>,
    webhook_topic: "demo/seed",
  }));
  await db.insert(schema.shopify_orders_raw).values(rawOrderRows);

  const rawItems = DEMO_SHOPIFY_ORDERS.flatMap((o, orderIdx) =>
    o.items.map((it, lineIdx) => ({
      shopify_order_id: o.id,
      line_id: `${o.id}:${lineIdx}`,
      sku: it.sku,
      qty: it.qty,
      price: String(it.price),
      currency: "USD",
      _orderIdx: orderIdx,
      _lineIdx: lineIdx,
    })),
  );
  await db.insert(schema.shopify_order_items_raw).values(
    rawItems.map(({ _orderIdx, _lineIdx, ...r }) => r),
  );

  // ─── sales (derived from Shopify demo orders, location=web) ───────────
  console.log(`→ seeding ${rawItems.length} sales rows…`);
  await db.insert(schema.sales).values(
    rawItems.map((it) => ({
      location_id: webLocationId,
      sku: it.sku,
      sold_at: parseDemoDate(DEMO_SHOPIFY_ORDERS[it._orderIdx].date),
      quantity: it.qty,
      unit_price: String(Number(it.price) / it.qty),
      currency: "USD",
      order_ref: DEMO_SHOPIFY_ORDERS[it._orderIdx].number,
      customer: DEMO_SHOPIFY_ORDERS[it._orderIdx].customer,
      line_index: it._lineIdx,
      source: "shopify",
      source_id: it.shopify_order_id,
      source_ref: "demo/seed",
    })),
  );

  // ─── orchestrator_logs (carry over demo entries) ──────────────────────
  console.log(`→ seeding ${DEMO_ORCHESTRATOR_LOGS.length} orchestrator_logs…`);
  await db.insert(schema.orchestrator_logs).values(
    DEMO_ORCHESTRATOR_LOGS.map((l) => ({
      type: l.severity === "critical" ? "error" : l.severity,
      message: `${l.agent}: ${l.message}`,
      details: { agent: l.agent, severity: l.severity, time: l.time },
    })),
  );

  // ─── ingestion_log (one row marking this seed) ────────────────────────
  await db.insert(schema.ingestion_log).values({
    source: "demo",
    event_type: "seed",
    source_ref: "pnpm db:seed",
    status: "committed",
    row_count:
      DEMO_PRODUCTS.length +
      DEMO_INVENTORY.length +
      DEMO_SIZE_MATRIX.length +
      DEMO_SHOPIFY_ORDERS.length +
      rawItems.length +
      DEMO_ORCHESTRATOR_LOGS.length +
      LOCATION_SEED.length,
    actor: "system",
    error: null,
    completed_at: new Date(),
  });

  console.log("✅ seed complete.");
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("❌ seed failed:", err);
    process.exit(1);
  });
