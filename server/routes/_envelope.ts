import type { DataProvenance, DataSourceType } from "@shared/schemas";

export interface Envelope<T> {
  data: T[];
  provenance: DataProvenance;
}

// Build an envelope-level provenance from a set of rows that each carry
// their own (source, ingested_at). Picks MAX(ingested_at) and the most
// common source across the returned rows.
export function buildProvenance(
  rows: Array<{ source?: string | null; ingested_at?: Date | string | null }>,
  fallbackSource: DataSourceType = "demo",
): DataProvenance {
  if (rows.length === 0) {
    return {
      source: fallbackSource,
      source_id: null,
      ingested_at: new Date(0).toISOString(),
    };
  }

  let latest = new Date(0);
  const counts = new Map<string, number>();
  for (const r of rows) {
    const d =
      r.ingested_at instanceof Date
        ? r.ingested_at
        : r.ingested_at
          ? new Date(r.ingested_at)
          : new Date(0);
    if (d > latest) latest = d;
    const s = r.source ?? fallbackSource;
    counts.set(s, (counts.get(s) ?? 0) + 1);
  }
  const entries = Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
  const [dominant] = entries[0];
  return {
    source: dominant as DataSourceType,
    source_id: null,
    ingested_at: latest.toISOString(),
  };
}

// postgres.js returns numeric columns as strings to preserve precision.
// We coerce at the route layer rather than globally so we don't lose the
// escape hatch for other numeric columns that might need full precision.
export const num = (v: string | number | null | undefined): number =>
  v === null || v === undefined ? 0 : Number(v);
