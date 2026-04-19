import { Router } from "express";
import { getDb, schema } from "../db";
import { buildProvenance } from "./_envelope";

export const purchaseOrdersRouter = Router();

purchaseOrdersRouter.get("/", async (_req, res, next) => {
  try {
    const db = getDb();
    const rows = await db.select().from(schema.purchase_orders);
    res.json({
      data: rows.map((r) => ({
        order_number: r.order_number,
        supplier: r.supplier,
        order_date: r.order_date,
        ship_date: r.ship_date,
        status: r.status,
        notes: r.notes,
      })),
      provenance: buildProvenance(rows),
    });
  } catch (err) {
    next(err);
  }
});
