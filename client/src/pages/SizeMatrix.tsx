// Size Matrix — Midnight Neon Theme
import { useState, useMemo } from "react";
import { useSizeMatrix, useProducts } from "@/data/hooks";
import { NEON } from "@/lib/constants";
import { formatEUR } from "@/lib/currency";
import SizePills from "@/components/SizePills";
import StatusBadge from "@/components/StatusBadge";

const SIZES = ["XS", "S", "M", "L", "XL", "XXL"] as const;
const SIZE_NEON: Record<string, string> = {
  XS: NEON.blue, S: NEON.green, M: NEON.purple, L: NEON.yellow, XL: NEON.pink, XXL: NEON.orange,
};
const SIZE_BG: Record<string, string> = {
  XS: "rgba(0,212,255,0.08)", S: "rgba(57,255,20,0.06)", M: "rgba(191,95,255,0.06)",
  L: "rgba(255,230,0,0.06)", XL: "rgba(255,45,120,0.06)", XXL: "rgba(255,107,26,0.06)",
};

export default function SizeMatrix() {
  const { data: sizeMatrix } = useSizeMatrix();
  const { data: products } = useProducts();
  const [view, setView] = useState<"visual" | "table">("visual");
  const [filterRef, setFilterRef] = useState<number | "all">("all");

  const allRefs = useMemo(
    () =>
      Array.from(new Set(sizeMatrix.map((r) => r.ref)))
        .filter(Boolean)
        .sort((a, b) => a - b),
    [sizeMatrix]
  );
  const filtered = useMemo(
    () => sizeMatrix.filter((r) => filterRef === "all" || r.ref === filterRef),
    [sizeMatrix, filterRef]
  );

  // Join-by-ref product lookup to derive unit cost (EUR) per size row.
  const productByRef = useMemo(
    () => new Map(products.map((p) => [p.ref, p])),
    [products]
  );

  const totalsBySize = useMemo(
    () => ({
      xs: filtered.reduce((s, r) => s + r.xs, 0),
      s: filtered.reduce((s, r) => s + r.s, 0),
      m: filtered.reduce((s, r) => s + r.m, 0),
      l: filtered.reduce((s, r) => s + r.l, 0),
      xl: filtered.reduce((s, r) => s + r.xl, 0),
      xxl: filtered.reduce((s, r) => s + r.xxl, 0),
    }),
    [filtered]
  );
  const grandTotal = useMemo(() => filtered.reduce((s, r) => s + r.total, 0), [filtered]);
  const grandCostEur = useMemo(() => {
    return filtered.reduce((s, r) => {
      const p = productByRef.get(r.ref);
      if (!p) return s;
      return s + p.unit_cost_eur * r.total;
    }, 0);
  }, [filtered, productByRef]);

  const rowUnitCostEur = (ref: number): number | null => {
    const p = productByRef.get(ref);
    return p ? p.unit_cost_eur : null;
  };

  const rowTotalCostEur = (ref: number, total: number): number | null => {
    const cost = rowUnitCostEur(ref);
    return cost === null ? null : cost * total;
  };

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Header */}
      <div className="bg-card border-b border-border px-6 py-5">
        <div className="flex items-start justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-2xl font-bold text-foreground" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
              Size Matrix
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5" style={{ fontFamily: "'Inter', sans-serif" }}>
              Orders 2120 & 2121 · {sizeMatrix.length} color variants · {grandTotal.toLocaleString()} total units
            </p>
          </div>
          <div className="flex gap-2 items-center flex-wrap">
            <div className="flex gap-1 flex-wrap">
              <button
                onClick={() => setFilterRef("all")}
                className="px-3 py-1.5 rounded-sm text-xs font-medium border transition-all"
                style={{
                  border: filterRef === "all" ? `1px solid ${NEON.blue}` : "1px solid var(--border)",
                  background: filterRef === "all" ? NEON.blue : "transparent",
                  color: filterRef === "all" ? "#000" : "var(--muted-foreground)",
                  fontFamily: "'Inter', sans-serif",
                }}
              >
                All
              </button>
              {allRefs.map((r) => (
                <button
                  key={r}
                  onClick={() => setFilterRef(r)}
                  className="px-3 py-1.5 rounded-sm text-xs font-medium border transition-all"
                  style={{
                    border: filterRef === r ? `1px solid ${NEON.blue}` : "1px solid var(--border)",
                    background: filterRef === r ? NEON.blue : "transparent",
                    color: filterRef === r ? "#000" : "var(--muted-foreground)",
                    fontFamily: "'IBM Plex Mono', monospace",
                  }}
                >
                  {r}
                </button>
              ))}
            </div>
            <div className="flex rounded-sm border border-border overflow-hidden ml-2">
              {(["visual", "table"] as const).map((v) => (
                <button
                  key={v}
                  onClick={() => setView(v)}
                  className="px-3 py-1.5 text-xs font-medium capitalize transition-colors"
                  style={{
                    background: view === v ? NEON.blue : "transparent",
                    color: view === v ? "#000" : "var(--muted-foreground)",
                    fontFamily: "'Inter', sans-serif",
                  }}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Size totals strip */}
        <div className="flex gap-2 mt-4 flex-wrap">
          {SIZES.map((sz) => {
            const key = sz.toLowerCase() as keyof typeof totalsBySize;
            const val = totalsBySize[key];
            const pct = grandTotal > 0 ? Math.round((val / grandTotal) * 100) : 0;
            return (
              <div key={sz} className="flex items-center gap-2 px-3 py-2 rounded-lg border border-border"
                style={{ background: SIZE_BG[sz] }}>
                <span className="text-xs font-bold" style={{ color: SIZE_NEON[sz], fontFamily: "'IBM Plex Mono', monospace" }}>{sz}</span>
                <span className="text-sm font-bold" style={{ color: SIZE_NEON[sz], fontFamily: "'IBM Plex Mono', monospace" }}>{val}</span>
                <span className="text-xs text-muted-foreground" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>{pct}%</span>
              </div>
            );
          })}
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg ml-auto"
            style={{ background: NEON.blue, color: "#000" }}>
            <span className="text-xs font-bold" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>TOTAL</span>
            <span className="text-sm font-bold" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>{grandTotal.toLocaleString()}</span>
            <span className="text-xs opacity-70" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>{formatEUR(grandCostEur, false)}</span>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 px-6 py-5">
        {view === "visual" ? (
          <div className="space-y-4">
            {allRefs
              .filter((r) => filterRef === "all" || filterRef === r)
              .map((ref) => {
                const refRows = sizeMatrix.filter((r2) => r2.ref === ref);
                const refProduct = productByRef.get(ref);
                const refTotal = refRows.reduce((s, r) => s + r.total, 0);
                const refCostEur = refProduct ? refProduct.unit_cost_eur * refTotal : 0;
                return (
                  <div key={ref} className="bg-card rounded-lg border border-border shadow-sm overflow-hidden animate-fade-up">
                    <div className="flex items-center gap-4 px-5 py-3 border-b border-border"
                      style={{ background: "rgba(0,212,255,0.05)" }}>
                      <div className="w-10 h-10 rounded-sm flex items-center justify-center flex-shrink-0 font-bold text-lg"
                        style={{ background: NEON.blue, color: "#000", fontFamily: "'Space Grotesk', sans-serif" }}>
                        {ref}
                      </div>
                      <div className="flex-1">
                        <div className="font-bold text-foreground" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                          {refProduct?.name ?? `REF ${ref}`}
                        </div>
                        <div className="text-xs text-muted-foreground" style={{ fontFamily: "'Inter', sans-serif" }}>
                          {refProduct?.material || "—"} · {refProduct?.season || "2026"}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold" style={{ color: NEON.blue, fontFamily: "'IBM Plex Mono', monospace" }}>{refTotal}</div>
                        <div className="text-xs text-muted-foreground" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>{formatEUR(refCostEur, false)}</div>
                      </div>
                    </div>
                    <div className="divide-y divide-border">
                      {refRows.map((row) => {
                        const unitCost = rowUnitCostEur(row.ref);
                        return (
                          <div key={`${ref}-${row.color}`} className="flex items-center gap-4 px-5 py-3 hover:bg-muted/20 transition-colors">
                            <div className="w-28 flex-shrink-0">
                              <span className="text-sm font-semibold text-foreground" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                                {row.color}
                              </span>
                            </div>
                            <div className="flex-1">
                              <SizePills xs={row.xs} s={row.s} m={row.m} l={row.l} xl={row.xl} xxl={row.xxl} total={row.total} />
                            </div>
                            <div className="flex items-center gap-3 flex-shrink-0">
                              {row.status && <StatusBadge kind="order" status={row.status} size="sm" />}
                              <span className="text-xs text-muted-foreground" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>{row.ship_date || "—"}</span>
                              {unitCost !== null && (
                                <span className="text-xs font-medium" style={{ color: NEON.yellow, fontFamily: "'IBM Plex Mono', monospace" }}>
                                  {formatEUR(unitCost)}/u
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
          </div>
        ) : (
          <div className="bg-card rounded-lg border border-border shadow-sm overflow-hidden animate-fade-up">
            <div className="overflow-x-auto">
              <table className="w-full data-table">
                <thead>
                  <tr>
                    <th className="text-left">REF</th>
                    <th className="text-left">Color</th>
                    {SIZES.map((sz) => (
                      <th key={sz} className="text-right" style={{ background: SIZE_BG[sz], color: SIZE_NEON[sz] }}>{sz}</th>
                    ))}
                    <th className="text-right">Total</th>
                    <th className="text-right">Unit Cost</th>
                    <th className="text-right">Total Cost</th>
                    <th className="text-left">Status</th>
                    <th className="text-left">Ship Date</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((row, i) => {
                    const unitCost = rowUnitCostEur(row.ref);
                    const totalCost = rowTotalCostEur(row.ref, row.total);
                    return (
                      <tr key={`${row.ref}-${row.color}`} className={i % 2 === 0 ? "" : "bg-muted/10"}>
                        <td><span className="font-bold" style={{ color: NEON.purple, fontFamily: "'IBM Plex Mono', monospace" }}>REF {row.ref}</span></td>
                        <td className="font-semibold text-foreground">{row.color}</td>
                        {[row.xs, row.s, row.m, row.l, row.xl, row.xxl].map((v, si) => (
                          <td key={si} className="text-right" style={{ fontFamily: "'IBM Plex Mono', monospace", background: SIZE_BG[SIZES[si]] }}>
                            <span style={{ color: v === 0 ? "rgba(240,244,255,0.2)" : SIZE_NEON[SIZES[si]] }}>{v}</span>
                          </td>
                        ))}
                        <td className="text-right font-bold" style={{ color: NEON.blue, fontFamily: "'IBM Plex Mono', monospace" }}>{row.total}</td>
                        <td className="text-right text-muted-foreground" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>{unitCost !== null ? formatEUR(unitCost) : "—"}</td>
                        <td className="text-right font-medium" style={{ color: NEON.yellow, fontFamily: "'IBM Plex Mono', monospace" }}>{totalCost !== null ? formatEUR(totalCost, false) : "—"}</td>
                        <td>{row.status ? <StatusBadge kind="order" status={row.status} size="sm" /> : "—"}</td>
                        <td className="text-muted-foreground" style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11 }}>{row.ship_date || "—"}</td>
                      </tr>
                    );
                  })}
                  <tr style={{ background: "rgba(0,212,255,0.08)", borderTop: `1px solid ${NEON.blue}40` }}>
                    <td className="font-bold" colSpan={2} style={{ color: NEON.blue, fontFamily: "'Space Grotesk', sans-serif" }}>GRAND TOTAL</td>
                    {Object.values(totalsBySize).map((v, i) => (
                      <td key={i} className="text-right font-bold" style={{ color: SIZE_NEON[SIZES[i]], fontFamily: "'IBM Plex Mono', monospace" }}>{v}</td>
                    ))}
                    <td className="text-right font-bold" style={{ color: NEON.blue, fontFamily: "'IBM Plex Mono', monospace" }}>{grandTotal}</td>
                    <td />
                    <td className="text-right font-bold" style={{ color: NEON.yellow, fontFamily: "'IBM Plex Mono', monospace" }}>{formatEUR(grandCostEur, false)}</td>
                    <td colSpan={2} />
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
