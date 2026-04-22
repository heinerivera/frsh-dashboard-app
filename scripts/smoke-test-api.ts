// Smoke test: hit each API endpoint and verify the response round-trips
// through the shared Zod schemas. Run via `tsx scripts/smoke-test-api.ts`
// with the server running on localhost:3000.

import { z } from "zod";
import {
  Product,
  SizeRow,
  InventoryRow,
  ShopifyOrder,
  DataProvenance,
} from "@shared/schemas";

const BASE = "http://localhost:3000";

const envelope = <T extends z.ZodTypeAny>(row: T) =>
  z.object({ data: z.array(row), provenance: DataProvenance });

async function check<T>(
  label: string,
  url: string,
  schema: z.ZodType<T>,
): Promise<number> {
  const res = await fetch(`${BASE}${url}`);
  if (!res.ok) throw new Error(`${url} → HTTP ${res.status}`);
  const body = await res.json();
  const parsed = schema.parse(body);
  const count = (parsed as { data?: unknown[] }).data?.length ?? 1;
  console.log(`  ✓ ${label} → ${count} row(s)`);
  return count;
}

async function main() {
  console.log("Smoke-testing FRSH API against shared Zod schemas…");

  // Health: bespoke shape.
  await check(
    "GET /api/health",
    "/api/health",
    z.object({ status: z.literal("ok"), db: z.literal("ok"), now: z.string() }),
  );

  await check("GET /api/products", "/api/products", envelope(Product));
  await check("GET /api/size-matrix", "/api/size-matrix", envelope(SizeRow));
  await check("GET /api/inventory", "/api/inventory", envelope(InventoryRow));
  await check(
    "GET /api/orders?source=shopify",
    "/api/orders?source=shopify",
    envelope(ShopifyOrder),
  );

  console.log("\nAll endpoints round-trip through shared schemas. ✅");
}

main().catch((err) => {
  console.error("❌ smoke test failed:", err);
  process.exit(1);
});
