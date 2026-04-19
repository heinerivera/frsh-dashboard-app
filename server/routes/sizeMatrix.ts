import { Router } from "express";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { getDb, schema } from "../db";
import { buildProvenance } from "./_envelope";
import { OrderStatus } from "@shared/schemas";
import type { SizeRow } from "@shared/schemas";

export const sizeMatrixRouter = Router();

const query = z.object({
  order: z.coerce.number().int().positive().optional(),
});

sizeMatrixRouter.get("/", async (req, res, next) => {
  try {
    const { order } = query.parse(req.query);
    const db = getDb();
    const rows = order
      ? await db
          .select()
          .from(schema.size_matrix)
          .where(eq(schema.size_matrix.order_number, order))
      : await db.select().from(schema.size_matrix);

    const data: SizeRow[] = rows.map((r) => ({
      ref: r.ref,
      color: r.color,
      xs: r.xs,
      s: r.s,
      m: r.m,
      l: r.l,
      xl: r.xl,
      xxl: r.xxl,
      total: r.xs + r.s + r.m + r.l + r.xl + r.xxl,
      status: r.status ? (r.status as z.infer<typeof OrderStatus>) : null,
      ship_date: r.ship_date,
    }));

    res.json({ data, provenance: buildProvenance(rows) });
  } catch (err) {
    next(err);
  }
});
