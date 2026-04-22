import { Router } from "express";
import { z } from "zod";
import { and, eq, desc, gte, lte } from "drizzle-orm";
import { getDb, schema } from "../db";
import { buildProvenance, num } from "./_envelope";
import { parseDateRange } from "./_dateRange";
import { DataSourceType } from "@shared/schemas";

export const salesRouter = Router();

const query = z.object({
  source: DataSourceType.optional(),
  location: z.enum(["pr_store", "web", "madrid"]).optional(),
  sku: z.string().optional(),
  limit: z.coerce.number().int().positive().max(1000).default(500),
});

salesRouter.get("/", async (req, res, next) => {
  try {
    const { source, location, sku, limit } = query.parse(req.query);
    const { from, to } = parseDateRange(req.query);
    const db = getDb();

    const locs = await db.select().from(schema.locations);
    const locByCode = new Map(locs.map((l) => [l.code, l.id]));
    const codeByLocId = new Map(locs.map((l) => [l.id, l.code]));

    const filters = [
      gte(schema.sales.sold_at, from),
      lte(schema.sales.sold_at, to),
    ];
    if (source) filters.push(eq(schema.sales.source, source));
    if (sku) filters.push(eq(schema.sales.sku, sku));
    if (location) {
      const id = locByCode.get(location);
      if (id) filters.push(eq(schema.sales.location_id, id));
    }

    const rows = await db
      .select()
      .from(schema.sales)
      .where(filters.length > 0 ? and(...filters) : undefined)
      .orderBy(desc(schema.sales.sold_at))
      .limit(limit);

    res.json({
      data: rows.map((r) => ({
        id: r.id,
        location: codeByLocId.get(r.location_id) ?? null,
        sku: r.sku,
        sold_at: r.sold_at?.toISOString(),
        quantity: r.quantity,
        unit_price: num(r.unit_price),
        currency: r.currency,
        order_ref: r.order_ref,
        customer: r.customer,
        line_index: r.line_index,
        source: r.source,
      })),
      provenance: buildProvenance(rows),
    });
  } catch (err) {
    next(err);
  }
});
