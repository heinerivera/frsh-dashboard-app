import { Router } from "express";
import { and, gte, lte } from "drizzle-orm";
import { getDb, schema } from "../db";
import { num } from "./_envelope";
import { parseDateRange } from "./_dateRange";
import { computeStats } from "@shared/stats";
import { DEFAULT_EUR_USD } from "@shared/fx";
import type {
  Product,
  SizeRow,
  InventoryRow,
  SalesChannel,
  OrderStatus,
} from "@shared/schemas";

export const statsRouter = Router();

const EMPTY_CHANNELS = { pr_store: 0, web: 0, madrid: 0 };

statsRouter.get("/", async (req, res, next) => {
  try {
    // Date range scopes only the sales aggregation (-> channel_sales on
    // each inventory row). Product catalog, size matrix, and purchase-order
    // rows are time-invariant snapshots — the filter has no meaning for them.
    const { from, to } = parseDateRange(req.query);
    const db = getDb();

    const [productRows, sizeRows, poiRows, locs, salesRows] = await Promise.all([
      db.select().from(schema.products),
      db.select().from(schema.size_matrix),
      db.select().from(schema.purchase_order_items),
      db.select().from(schema.locations),
      db
        .select({
          sku: schema.sales.sku,
          location_id: schema.sales.location_id,
          quantity: schema.sales.quantity,
        })
        .from(schema.sales)
        .where(
          and(
            gte(schema.sales.sold_at, from),
            lte(schema.sales.sold_at, to),
          ),
        ),
    ]);

    const products: Product[] = productRows.map((r) => ({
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
    }));

    const sizeMatrix: SizeRow[] = sizeRows.map((r) => ({
      ref: r.ref,
      color: r.color,
      xs: r.xs,
      s: r.s,
      m: r.m,
      l: r.l,
      xl: r.xl,
      xxl: r.xxl,
      total: r.xs + r.s + r.m + r.l + r.xl + r.xxl,
      status: (r.status as OrderStatus | null) ?? null,
      ship_date: r.ship_date,
    }));

    const codeByLocId = new Map(locs.map((l) => [l.id, l.code]));
    const bySku = new Map<string, typeof EMPTY_CHANNELS>();
    for (const s of salesRows) {
      if (!s.sku) continue;
      const code = codeByLocId.get(s.location_id);
      if (code !== "pr_store" && code !== "web" && code !== "madrid") continue;
      const rec = bySku.get(s.sku) ?? { ...EMPTY_CHANNELS };
      rec[code as SalesChannel] += s.quantity;
      bySku.set(s.sku, rec);
    }

    const inventory: InventoryRow[] = poiRows.map((item) => ({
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
      status: item.status as OrderStatus,
    }));

    const stats = computeStats(products, sizeMatrix, inventory, {
      eurToUsd: DEFAULT_EUR_USD,
    });

    res.json({ data: stats });
  } catch (err) {
    next(err);
  }
});
