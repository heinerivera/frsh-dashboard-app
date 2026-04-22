import { Router } from "express";
import { getDb, schema } from "../db";

export const locationsRouter = Router();

locationsRouter.get("/", async (_req, res, next) => {
  try {
    const db = getDb();
    const rows = await db.select().from(schema.locations);
    res.json({
      data: rows.map((r) => ({
        id: r.id,
        code: r.code,
        name: r.name,
        type: r.type,
        currency: r.currency,
        timezone: r.timezone,
        entity_code: r.entity_code,
        active: r.active,
      })),
    });
  } catch (err) {
    next(err);
  }
});
