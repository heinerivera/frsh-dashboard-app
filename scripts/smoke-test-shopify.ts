// Live-DB smoke test for the Shopify mapper. Requires a running Postgres
// (DATABASE_URL) and the schema migrated. Verifies:
//   1. A Shopify order payload ingests cleanly (3 tables touched).
//   2. Ingesting the same payload again does NOT create duplicates
//      (idempotency regression guard required by ground rule 3).
//
// Run: `pnpm tsx --env-file=.env scripts/smoke-test-shopify.ts`

import { sql } from "drizzle-orm";
import { getDb, schema, closeDb } from "../server/db";
import { ingestShopifyOrder } from "../server/integrations/shopify/mapper";

const SHOP = "smoke-test.myshopify.com";
const ORDER_ID = "99999000001";

const PAYLOAD = {
  id: ORDER_ID,
  name: "#SMOKE-1",
  created_at: new Date().toISOString(),
  currency: "USD",
  total_price: "99.99",
  financial_status: "paid",
  fulfillment_status: null,
  location_id: null,
  customer: { first_name: "Smoke", last_name: "Test", email: "smoke@test.dev" },
  line_items: [
    { id: "line-1", sku: "FRSH-001-NVY", quantity: 1, price: "34.99" },
    { id: "line-2", sku: "UNKNOWN-SKU-XYZ", quantity: 2, price: "65.00" },
  ],
};

async function count(table: string, where: string): Promise<number> {
  const db = getDb();
  const result = await db.execute<{ c: number }>(
    sql.raw(`SELECT COUNT(*)::int AS c FROM ${table} WHERE ${where}`),
  );
  return Number(result[0].c);
}

async function main() {
  console.log("Smoke test: Shopify mapper against live DB");

  // Clean slate — remove any prior smoke data.
  const db = getDb();
  await db.execute(sql`
    DELETE FROM sales WHERE source = 'shopify' AND source_id = ${ORDER_ID};
  `);
  await db.execute(sql`
    DELETE FROM shopify_order_items_raw WHERE shopify_order_id = ${ORDER_ID};
  `);
  await db.execute(sql`
    DELETE FROM shopify_orders_raw WHERE shopify_order_id = ${ORDER_ID};
  `);

  console.log("→ first ingest");
  const r1 = await ingestShopifyOrder(SHOP, PAYLOAD, "orders/create");
  console.log(
    `  sales_rows=${r1.sales_rows} unmapped=${JSON.stringify(r1.unmapped_skus)}`,
  );

  const raw1 = await count(
    "shopify_orders_raw",
    `shopify_order_id = '${ORDER_ID}'`,
  );
  const items1 = await count(
    "shopify_order_items_raw",
    `shopify_order_id = '${ORDER_ID}'`,
  );
  const sales1 = await count(
    "sales",
    `source = 'shopify' AND source_id = '${ORDER_ID}'`,
  );
  console.log(
    `  → shopify_orders_raw=${raw1} items_raw=${items1} sales=${sales1}`,
  );
  if (raw1 !== 1 || items1 !== 2 || sales1 !== 2) {
    throw new Error("first ingest row counts wrong");
  }

  console.log("→ second ingest (same payload, must be idempotent)");
  await ingestShopifyOrder(SHOP, PAYLOAD, "orders/updated");

  const raw2 = await count(
    "shopify_orders_raw",
    `shopify_order_id = '${ORDER_ID}'`,
  );
  const items2 = await count(
    "shopify_order_items_raw",
    `shopify_order_id = '${ORDER_ID}'`,
  );
  const sales2 = await count(
    "sales",
    `source = 'shopify' AND source_id = '${ORDER_ID}'`,
  );
  console.log(
    `  → shopify_orders_raw=${raw2} items_raw=${items2} sales=${sales2}`,
  );
  if (raw2 !== 1 || items2 !== 2 || sales2 !== 2) {
    throw new Error("idempotency broken — counts changed on re-ingest");
  }

  // Unmapped SKU reporting
  if (r1.unmapped_skus.length !== 1 || r1.unmapped_skus[0] !== "UNKNOWN-SKU-XYZ") {
    throw new Error("unmapped SKU reporting wrong");
  }

  // Clean up.
  await db.execute(sql`
    DELETE FROM sales WHERE source = 'shopify' AND source_id = ${ORDER_ID};
  `);
  await db.execute(sql`
    DELETE FROM shopify_order_items_raw WHERE shopify_order_id = ${ORDER_ID};
  `);
  await db.execute(sql`
    DELETE FROM shopify_orders_raw WHERE shopify_order_id = ${ORDER_ID};
  `);

  console.log("\nAll checks passed ✅ (ingest → idempotent re-ingest → cleanup)");
  await closeDb();
}

main().catch(async (err) => {
  console.error("❌ smoke test failed:", err);
  await closeDb();
  process.exit(1);
});
