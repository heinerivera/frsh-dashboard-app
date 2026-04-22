import { Router } from "express";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { getDb, schema } from "../db";
import { buildProvenance } from "./_envelope";
import { parseDateRange } from "./_dateRange";
import { OrderStatus } from "@shared/schemas";
import type { InventoryRow, SalesChannel } from "@shared/schemas";

export const inventoryRouter = Router();

const query = z.object({
  order: z.coerce.number().int().positive().optional(),
  location: z.enum(["pr_store", "web", "madrid"]).optional(),
});

const EMPTY_CHANNELS = { pr_store: 0, web: 0, madrid: 0 };

inventoryRouter.get("/", async (req, res, next) => {
  try {
    const { order } = query.parse(req.query);
    // Inventory is a current-snapshot view — stock-on-hand has no
    // meaningful notion of "as of a past date" yet. We still validate
    // `from`/`to` so the frontend FilterContext can pass them uniformly
    // without 400s, and so bad input fails loudly at this edge.
    parseDateRange(req.query);
    const db = getDb();

    const items = order
      ? await db
          .select()
          .from(schema.purchase_order_items)
          .where(eq(schema.purchase_order_items.order_number, order))
      : await db.select().from(schema.purchase_order_items);

    const [locs, salesRows] = await Promise.all([
      db.select().from(schema.locations),
      db
        .select({
          sku: schema.sales.sku,
          location_id: schema.sales.location_id,
          quantity: schema.sales.quantity,
        })
        .from(schema.sales),
    ]);

    const codeByLocId = new Map(locs.map((l) => [l.id, l.code]));

    // Aggregate sales quantity per (sku, location.code) — in-memory is fine
    // at current volumes; push to SQL if row counts balloon.
    const bySku = new Map<string, { pr_store: number; web: number; madrid: number }>();
    for (const s of salesRows) {
      if (!s.sku) continue;
      const code = codeByLocId.get(s.location_id);
      if (code !== "pr_store" && code !== "web" && code !== "madrid") continue;
      const rec = bySku.get(s.sku) ?? { ...EMPTY_CHANNELS };
      rec[code as SalesChannel] += s.quantity;
      bySku.set(s.sku, rec);
    }

    const data: InventoryRow[] = items.map((item) => ({
      order_number: item.order_number,
      ref: item.ref,
      sku: item.sku ?? undefined,
      product_name: item.product_name,
      color: item.color,
      ordered_qty: item.ordered_qty,
      order_date: null,
      ship_date: null,
      received_qty: item.received_qty,
      channel_sales:
        item.sku && bySku.has(item.sku)
          ? bySku.get(item.sku)!
          : { ...EMPTY_CHANNELS },
      seeded_qty: item.seeded_qty,
      faulty_qty: item.faulty_qty,
      claim_status: item.claim_status,
      status: item.status as z.infer<typeof OrderStatus>,
    }));

    res.json({ data, provenance: buildProvenance(items) });
  } catch (err) {
    next(err);
  }
});
