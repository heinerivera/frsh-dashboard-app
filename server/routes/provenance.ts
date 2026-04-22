import { Router } from "express";
import { sql } from "drizzle-orm";
import { getDb } from "../db";

export const provenanceRouter = Router();

// Returns the most recent ingested_at per (source, table). Used by the
// client's freshness indicators. One row per (table, source) pair.
provenanceRouter.get("/", async (_req, res, next) => {
  try {
    const db = getDb();
    const rows = await db.execute<{
      table_name: string;
      source: string;
      latest_ingested_at: string;
      row_count: number;
    }>(sql`
      with bytable as (
        select 'products' as table_name, source, max(ingested_at) as latest_ingested_at, count(*)::int as row_count from products group by source
        union all
        select 'purchase_order_items', source, max(ingested_at), count(*)::int from purchase_order_items group by source
        union all
        select 'size_matrix', source, max(ingested_at), count(*)::int from size_matrix group by source
        union all
        select 'sales', source, max(ingested_at), count(*)::int from sales group by source
        union all
        select 'financial_events', source, max(ingested_at), count(*)::int from financial_events group by source
        union all
        select 'inventory', source, max(ingested_at), count(*)::int from inventory group by source
      )
      select * from bytable order by table_name, source
    `);

    res.json({
      data: rows.map((r) => ({
        table: r.table_name,
        source: r.source,
        latest_ingested_at: r.latest_ingested_at,
        row_count: Number(r.row_count),
      })),
    });
  } catch (err) {
    next(err);
  }
});
