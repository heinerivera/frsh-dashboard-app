import { Router } from "express";
import { z } from "zod";
import { and, gte, lte } from "drizzle-orm";
import { getDb, schema } from "../db";
import { buildProvenance, num } from "./_envelope";
import { parseDateRange } from "./_dateRange";
import { badRequest } from "../lib/errors";
import type { ShopifyOrder } from "@shared/schemas";

export const ordersRouter = Router();

const query = z.object({
  source: z.enum(["shopify"]),
});

// Source-agnostic route per the design constraint. Only `source=shopify` is
// implemented in Phase 10; later sources (square, lightspeed) aggregate
// similar payloads into this endpoint.
ordersRouter.get("/", async (req, res, next) => {
  try {
    const parsed = query.safeParse(req.query);
    if (!parsed.success) {
      throw badRequest(
        "Query param `source` is required (only `shopify` is supported today).",
      );
    }

    const { from, to } = parseDateRange(req.query);
    const db = getDb();

    // Orders with null ordered_at are excluded — an undated order can't
    // belong to any range. Items are pulled whole and joined in-memory
    // against the filtered order set below.
    const [orders, items] = await Promise.all([
      db
        .select()
        .from(schema.shopify_orders_raw)
        .where(
          and(
            gte(schema.shopify_orders_raw.ordered_at, from),
            lte(schema.shopify_orders_raw.ordered_at, to),
          ),
        ),
      db.select().from(schema.shopify_order_items_raw),
    ]);

    const itemsByOrder = new Map<string, typeof items>();
    for (const item of items) {
      const arr = itemsByOrder.get(item.shopify_order_id) ?? [];
      arr.push(item);
      itemsByOrder.set(item.shopify_order_id, arr);
    }

    const data: ShopifyOrder[] = orders.map((o) => {
      const payload = (o.payload ?? {}) as {
        date?: string;
        confirmed?: boolean;
      };
      return {
        id: o.shopify_order_id,
        number: o.number ?? `#${o.shopify_order_id}`,
        customer: o.customer ?? "",
        date: payload.date ?? o.ordered_at?.toISOString() ?? "",
        total: num(o.total),
        status:
          (o.status as ShopifyOrder["status"]) ?? "unfulfilled",
        payment:
          (o.payment_status as ShopifyOrder["payment"]) ?? "pending",
        items: (itemsByOrder.get(o.shopify_order_id) ?? []).map((i) => ({
          sku: i.sku ?? "",
          qty: i.qty,
          price: num(i.price),
        })),
        confirmed: payload.confirmed ?? false,
      };
    });

    // Provenance: derive from received_at on raw orders — closest proxy for
    // "when did this data arrive" since the raw table is the ingestion sink.
    res.json({
      data,
      provenance: buildProvenance(
        orders.map((o) => ({ source: "shopify", ingested_at: o.received_at })),
        "shopify",
      ),
    });
  } catch (err) {
    next(err);
  }
});
