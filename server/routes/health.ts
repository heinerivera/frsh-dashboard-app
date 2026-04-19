import { Router } from "express";
import { sql } from "drizzle-orm";
import { getDb } from "../db";

export const healthRouter = Router();

healthRouter.get("/", async (_req, res, next) => {
  try {
    const db = getDb();
    await db.execute(sql`select 1`);
    res.json({ status: "ok", db: "ok", now: new Date().toISOString() });
  } catch (err) {
    next(err);
  }
});
