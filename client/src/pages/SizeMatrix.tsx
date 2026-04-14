// Size Matrix page — FRSH Tienda Madrid design
import { useState } from "react";
import { sizeMatrix, products } from "@/lib/data";
import SizePills from "@/components/SizePills";
import StatusBadge from "@/components/StatusBadge";
import { useTheme } from "@/contexts/ThemeContext";

const SIZES = ["XS", "S", "M", "L", "XL", "XXL"] as const;

const SIZE_COLORS_LIGHT = { XS: "#F5E8E6", S: "#F0EAE0", M: "#E8EDE4", L: "#E4EAF0", XL: "#EDE4F0", XXL: "#F5E6E8" };
const SIZE_COLORS_DARK  = { XS: "#2E1A18", S: "#2A2010", M: "#1A2A18", L: "#1A2030", XL: "#2A1A30", XXL: "#2E1A20" };

export default function SizeMatrix() {
  const [view, setView] = useState<"visual" | "table">("visual");
  const [filterRef, setFilterRef] = useState<number | "all">("all");
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const SIZE_COLORS = isDark ? SIZE_COLORS_DARK : SIZE_COLORS_LIGHT;

  const refs = [1, 2, 3, 4];
  const filtered = sizeMatrix.filter(r => filterRef === "all" || r.ref === filterRef);

  const totalsBySize = {
    xs:  sizeMatrix.reduce((s, r) => s + r.xs, 0),
    s:   sizeMatrix.reduce((s, r) => s + r.s, 0),
    m:   sizeMatrix.reduce((s, r) => s + r.m, 0),
    l:   sizeMatrix.reduce((s, r) => s + r.l, 0),
    xl:  sizeMatrix.reduce((s, r) => s + r.xl, 0),
    xxl: sizeMatrix.reduce((s, r) => s + r.xxl, 0),
  };
  const grandTotal = sizeMatrix.reduce((s, r) => s + r.total, 0);
  const grandCost  = sizeMatrix.reduce((s, r) => s + (r.total_cost || 0), 0);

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
              Order 2121 · {sizeMatrix.length} color variants · {grandTotal.toLocaleString()} total units
            </p>
          </div>
          <div className="flex gap-2 items-center flex-wrap">
            <div className="flex gap-1">
              <button onClick={() => setFilterRef("all")}
                className="px-3 py-1.5 rounded-sm text-xs font-medium border transition-all"
                style={{ border: filterRef === "all" ? "1px solid var(--frsh-primary)" : "1px solid var(--border)", background: filterRef === "all" ? "var(--frsh-primary)" : "transparent", color: filterRef === "all" ? "white" : "var(--muted-foreground)", fontFamily: "'Inter', sans-serif" }}>
                All
              </button>
              {refs.map(r => (
                <button key={r} onClick={() => setFilterRef(r)}
                  className="px-3 py-1.5 rounded-sm text-xs font-medium border transition-all"
                  style={{ border: filterRef === r ? "1px solid var(--frsh-primary)" : "1px solid var(--border)", background: filterRef === r ? "var(--frsh-primary)" : "transparent", color: filterRef === r ? "white" : "var(--muted-foreground)", fontFamily: "'IBM Plex Mono', monospace" }}>
                  REF {r}
                </button>
              ))}
            </div>
            <div className="flex rounded-sm border border-border overflow-hidden ml-2">
              {(["visual", "table"] as const).map(v => (
                <button key={v} onClick={() => setView(v)}
                  className="px-3 py-1.5 text-xs font-medium capitalize transition-colors"
                  style={{ background: view === v ? "var(--frsh-primary)" : "transparent", color: view === v ? "white" : "var(--muted-foreground)", fontFamily: "'Inter', sans-serif" }}>
                  {v}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Size totals strip */}
        <div className="flex gap-3 mt-4 flex-wrap">
          {SIZES.map(sz => {
            const key = sz.toLowerCase() as keyof typeof totalsBySize;
            const val = totalsBySize[key];
            const pct = Math.round((val / grandTotal) * 100);
            return (
              <div key={sz} className="flex items-center gap-2 px-3 py-2 rounded-sm border border-border"
                style={{ background: SIZE_COLORS[sz] }}>
                <span className="text-xs font-bold text-foreground" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>{sz}</span>
                <span className="text-sm font-bold" style={{ color: "var(--frsh-primary)", fontFamily: "'IBM Plex Mono', monospace" }}>{val}</span>
                <span className="text-xs text-muted-foreground" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>{pct}%</span>
              </div>
            );
          })}
          <div className="flex items-center gap-2 px-3 py-2 rounded-sm ml-auto text-white"
            style={{ background: "var(--frsh-primary)" }}>
            <span className="text-xs font-bold" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>TOTAL</span>
            <span className="text-sm font-bold" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>{grandTotal.toLocaleString()}</span>
            <span className="text-xs opacity-70" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>${grandCost.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 px-6 py-5">
        {view === "visual" ? (
          <div className="space-y-4">
            {refs.filter(r => filterRef === "all" || filterRef === r).map(ref => {
              const refRows = sizeMatrix.filter(r2 => r2.ref === ref);
              const refProduct = products.find(p => p.name.includes(`REF ${ref}`));
              const refTotal = refRows.reduce((s, r) => s + r.total, 0);
              const refCost  = refRows.reduce((s, r) => s + (r.total_cost || 0), 0);
              return (
                <div key={ref} className="bg-card rounded-lg border border-border shadow-sm overflow-hidden animate-fade-up">
                  <div className="flex items-center gap-4 px-5 py-3 border-b border-border" style={{ background: isDark ? "rgba(138,150,188,0.10)" : "rgba(138,150,188,0.07)" }}>
                    <div className="w-10 h-10 rounded-sm flex items-center justify-center flex-shrink-0 text-white font-bold text-lg"
                      style={{ background: "var(--frsh-primary)", fontFamily: "'Space Grotesk', sans-serif" }}>
                      {ref}
                    </div>
                    <div className="flex-1">
                      <div className="font-bold text-foreground" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                        {refProduct?.name.split(" — ")[0] || `REF ${ref}`}
                      </div>
                      <div className="text-xs text-muted-foreground" style={{ fontFamily: "'Inter', sans-serif" }}>
                        {refProduct?.material} · {refProduct?.season}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold" style={{ color: "var(--frsh-primary)", fontFamily: "'IBM Plex Mono', monospace" }}>{refTotal}</div>
                      <div className="text-xs text-muted-foreground" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>${refCost.toLocaleString()}</div>
                    </div>
                  </div>
                  <div className="divide-y divide-border">
                    {refRows.map(row => (
                      <div key={`${ref}-${row.color}`} className="flex items-center gap-4 px-5 py-3 hover:bg-muted/30 transition-colors">
                        <div className="w-24 flex-shrink-0">
                          <span className="text-sm font-semibold text-foreground" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                            {row.color}
                          </span>
                        </div>
                        <div className="flex-1">
                          <SizePills xs={row.xs} s={row.s} m={row.m} l={row.l} xl={row.xl} xxl={row.xxl} total={row.total} />
                        </div>
                        <div className="flex items-center gap-3 flex-shrink-0">
                          {row.status && <StatusBadge status={row.status} size="sm" />}
                          <span className="text-xs text-muted-foreground" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>{row.ship_date}</span>
                          {row.unit_cost && (
                            <span className="text-xs font-medium text-muted-foreground" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>${row.unit_cost}/u</span>
                          )}
                        </div>
                      </div>
                    ))}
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
                    {SIZES.map(sz => <th key={sz} className="text-right" style={{ background: SIZE_COLORS[sz] }}>{sz}</th>)}
                    <th className="text-right">Total</th>
                    <th className="text-right">Unit Cost</th>
                    <th className="text-right">Total Cost</th>
                    <th className="text-left">Status</th>
                    <th className="text-left">Ship Date</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((row, i) => (
                    <tr key={`${row.ref}-${row.color}`} className={i % 2 === 0 ? "" : "bg-muted/20"}>
                      <td><span className="font-bold" style={{ color: "var(--frsh-primary)", fontFamily: "'IBM Plex Mono', monospace" }}>REF {row.ref}</span></td>
                      <td className="font-semibold text-foreground">{row.color}</td>
                      {[row.xs, row.s, row.m, row.l, row.xl, row.xxl].map((v, si) => (
                        <td key={si} className="text-right" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
                          <span className={v === 0 ? "text-muted-foreground/40" : "text-foreground font-medium"}>{v}</span>
                        </td>
                      ))}
                      <td className="text-right font-bold" style={{ color: "var(--frsh-primary)", fontFamily: "'IBM Plex Mono', monospace" }}>{row.total}</td>
                      <td className="text-right text-muted-foreground" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>{row.unit_cost ? `$${row.unit_cost}` : "—"}</td>
                      <td className="text-right font-medium" style={{ color: "var(--frsh-secondary-deep)", fontFamily: "'IBM Plex Mono', monospace" }}>{row.total_cost ? `$${row.total_cost.toLocaleString()}` : "—"}</td>
                      <td>{row.status ? <StatusBadge status={row.status} size="sm" /> : "—"}</td>
                      <td className="text-muted-foreground" style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11 }}>{row.ship_date || "—"}</td>
                    </tr>
                  ))}
                  <tr style={{ background: "var(--frsh-primary)" }}>
                    <td className="font-bold text-white" colSpan={2} style={{ fontFamily: "'Space Grotesk', sans-serif" }}>GRAND TOTAL</td>
                    {Object.values(totalsBySize).map((v, i) => (
                      <td key={i} className="text-right font-bold text-white" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>{v}</td>
                    ))}
                    <td className="text-right font-bold text-white" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>{grandTotal}</td>
                    <td />
                    <td className="text-right font-bold text-white" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>${grandCost.toLocaleString()}</td>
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
