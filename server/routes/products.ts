import { Router } from "express";
import { eq } from "drizzle-orm";
import { getDb, schema } from "../db";
import { notFound } from "../lib/errors";
import { buildProvenance, num } from "./_envelope";
import type { Product } from "@shared/schemas";

export const productsRouter = Router();

function toProduct(r: typeof schema.products.$inferSelect): Product {
  return {
    sku: r.sku,
    ref: r.ref,
    name: r.name,
    category: r.category as Product["category"],
    color: r.color,
    material: r.material,
    unit_cost_eur: num(r.unit_cost_eur),
    retail_price_usd: num(r.retail_price_usd),
    season: r.season,
    launch_date: r.launch_date,
    lifecycle: r.lifecycle as Product["lifecycle"],
    notes: r.notes,
  };
}

productsRouter.get("/", async (_req, res, next) => {
  try {
    const db = getDb();
    const rows = await db.select().from(schema.products);
    res.json({
      data: rows.map(toProduct),
      provenance: buildProvenance(rows),
    });
  } catch (err) {
    next(err);
  }
});

productsRouter.get("/:sku", async (req, res, next) => {
  try {
    const db = getDb();
    const rows = await db
      .select()
      .from(schema.products)
      .where(eq(schema.products.sku, req.params.sku))
      .limit(1);
    if (rows.length === 0) throw notFound(`Product not found: ${req.params.sku}`);
    res.json({
      data: toProduct(rows[0]),
      provenance: buildProvenance(rows),
    });
  } catch (err) {
    next(err);
  }
});
