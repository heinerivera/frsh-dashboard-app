import { z } from "zod";
import { eq } from "drizzle-orm";
import { getDb, schema } from "../../db";
import { logger } from "../../lib/logger";

// Zod schema for the subset of a Shopify order payload we rely on.
// Shopify includes many more fields; we keep the raw blob in jsonb.
export const ShopifyOrderPayload = z.object({
  id: z.union([z.number(), z.string()]).transform((v) => String(v)),
  name: z.string(),
  created_at: z.string(),
  updated_at: z.string().optional(),
  currency: z.string(),
  total_price: z.union([z.number(), z.string()]).transform((v) => Number(v)),
  financial_status: z.string().nullable().optional(),
  fulfillment_status: z.string().nullable().optional(),
  location_id: z.union([z.number(), z.string()]).nullable().optional(),
  customer: z
    .object({
      first_name: z.string().nullable().optional(),
      last_name: z.string().nullable().optional(),
      email: z.string().nullable().optional(),
    })
    .nullable()
    .optional(),
  line_items: z
    .array(
      z.object({
        id: z.union([z.number(), z.string()]).transform((v) => String(v)),
        sku: z.string().nullable().optional(),
        quantity: z.number().int().positive(),
        price: z.union([z.number(), z.string()]).transform((v) => Number(v)),
      }),
    )
    .min(1),
});

export type ShopifyOrderPayload = z.infer<typeof ShopifyOrderPayload>;

function formatCustomer(c: ShopifyOrderPayload["customer"]): string {
  if (!c) return "";
  const parts = [c.first_name, c.last_name].filter(Boolean);
  return parts.join(" ").trim() || c.email || "";
}

// Upsert one Shopify order payload. Writes to three tables:
//   shopify_orders_raw        (header + full raw payload)
//   shopify_order_items_raw   (one row per line item)
//   sales                     (one row per line item, canonical ledger)
//
// Idempotent: primary keys + unique indexes carry the dedup. Re-running
// the same payload updates the existing rows rather than duplicating.
export async function ingestShopifyOrder(
  shopDomain: string,
  rawJson: unknown,
  webhookTopic: string,
): Promise<{ sales_rows: number; unmapped_skus: string[] }> {
  const payload = ShopifyOrderPayload.parse(rawJson);
  const db = getDb();

  // Resolve location via locations.shopify_location_id; fall back to "web".
  const locs = await db.select().from(schema.locations);
  let locationId: string | undefined;
  if (payload.location_id != null) {
    const match = locs.find(
      (l) => l.shopify_location_id === String(payload.location_id),
    );
    if (match) locationId = match.id;
  }
  if (!locationId) {
    const web = locs.find((l) => l.code === "web");
    if (!web)
      throw new Error(
        "No `web` location configured — cannot resolve Shopify sales.",
      );
    locationId = web.id;
  }

  // ─── shopify_orders_raw ────────────────────────────────────────────────
  await db
    .insert(schema.shopify_orders_raw)
    .values({
      shopify_order_id: payload.id,
      shop_domain: shopDomain,
      number: payload.name,
      customer: formatCustomer(payload.customer),
      ordered_at: new Date(payload.created_at),
      total: String(payload.total_price),
      currency: payload.currency,
      status: payload.fulfillment_status ?? "unfulfilled",
      payment_status: payload.financial_status ?? "pending",
      shopify_location_id:
        payload.location_id != null ? String(payload.location_id) : null,
      payload: rawJson as Record<string, unknown>,
      webhook_topic: webhookTopic,
    })
    .onConflictDoUpdate({
      target: schema.shopify_orders_raw.shopify_order_id,
      set: {
        number: payload.name,
        customer: formatCustomer(payload.customer),
        total: String(payload.total_price),
        status: payload.fulfillment_status ?? "unfulfilled",
        payment_status: payload.financial_status ?? "pending",
        payload: rawJson as Record<string, unknown>,
        webhook_topic: webhookTopic,
        updated_at: new Date(),
      },
    });

  // ─── shopify_order_items_raw ──────────────────────────────────────────
  // Drop-and-reinsert line items so line removals (on `orders/updated`)
  // are reflected. Cheap because line counts are tiny.
  await db
    .delete(schema.shopify_order_items_raw)
    .where(eq(schema.shopify_order_items_raw.shopify_order_id, payload.id));

  await db.insert(schema.shopify_order_items_raw).values(
    payload.line_items.map((li) => ({
      shopify_order_id: payload.id,
      line_id: li.id,
      sku: li.sku ?? null,
      qty: li.quantity,
      price: String(li.price),
      currency: payload.currency,
    })),
  );

  // ─── sales — canonical ledger ─────────────────────────────────────────
  const productSkus = new Set(
    (await db.select({ sku: schema.products.sku }).from(schema.products)).map(
      (p) => p.sku,
    ),
  );
  const unmappedSkus: string[] = [];

  for (let i = 0; i < payload.line_items.length; i++) {
    const li = payload.line_items[i];
    const skuValid = li.sku && productSkus.has(li.sku);
    if (li.sku && !skuValid) unmappedSkus.push(li.sku);

    await db
      .insert(schema.sales)
      .values({
        location_id: locationId,
        sku: skuValid ? li.sku : null,
        sold_at: new Date(payload.created_at),
        quantity: li.quantity,
        unit_price: String(li.price / li.quantity),
        currency: payload.currency,
        order_ref: payload.name,
        customer: formatCustomer(payload.customer),
        line_index: i,
        source: "shopify",
        source_id: payload.id,
        source_ref: webhookTopic,
      })
      .onConflictDoUpdate({
        target: [
          schema.sales.source,
          schema.sales.source_id,
          schema.sales.line_index,
        ],
        set: {
          location_id: locationId,
          sku: skuValid ? li.sku : null,
          quantity: li.quantity,
          unit_price: String(li.price / li.quantity),
          currency: payload.currency,
          order_ref: payload.name,
          customer: formatCustomer(payload.customer),
          sold_at: new Date(payload.created_at),
          source_ref: webhookTopic,
        },
      });
  }

  if (unmappedSkus.length > 0) {
    logger.warn(
      { shop: shopDomain, order: payload.id, unmappedSkus },
      "Shopify order contained SKUs not in products catalog",
    );
  }

  return {
    sales_rows: payload.line_items.length,
    unmapped_skus: unmappedSkus,
  };
}

// For orders/cancelled. Preserves the sales rows (historical fact), updates
// the raw row's status so downstream reporting can filter them out.
export async function markOrderCancelled(
  shopifyOrderId: string,
): Promise<void> {
  const db = getDb();
  await db
    .update(schema.shopify_orders_raw)
    .set({ status: "cancelled", updated_at: new Date() })
    .where(eq(schema.shopify_orders_raw.shopify_order_id, shopifyOrderId));
}
