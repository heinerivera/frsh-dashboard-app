// Size Matrix page — Clean-Room Operations design
import { useState } from "react";
import { sizeMatrix, products } from "@/lib/data";
import SizePills from "@/components/SizePills";
import StatusBadge from "@/components/StatusBadge";

const SIZES = ["XS", "S", "M", "L", "XL", "XXL"] as const;
const SIZE_COLORS = {
  XS: "#E8F4F4",
  S: "#D1ECF1",
  M: "#D4EDDA",
  L: "#FFF3CD",
  XL: "#FFE5D0",
  XXL: "#F8D7DA",
};

export default function SizeMatrix() {
  const [view, setView] = useState<"visual" | "table">("visual");
  const [filterRef, setFilterRef] = useState<number | "all">("all");

  const refs = [1, 2, 3, 4];
  const filtered = sizeMatrix.filter(r => filterRef === "all" || r.ref === filterRef);

  const totalsBySize = {
    xs: sizeMatrix.reduce((s, r) => s + r.xs, 0),
    s: sizeMatrix.reduce((s, r) => s + r.s, 0),
    m: sizeMatrix.reduce((s, r) => s + r.m, 0),
    l: sizeMatrix.reduce((s, r) => s + r.l, 0),
    xl: sizeMatrix.reduce((s, r) => s + r.xl, 0),
    xxl: sizeMatrix.reduce((s, r) => s + r.xxl, 0),
  };
  const grandTotal = sizeMatrix.reduce((s, r) => s + r.total, 0);
  const grandCost = sizeMatrix.reduce((s, r) => s + (r.total_cost || 0), 0);

  return (
    <div className="flex flex-col min-h-screen bg-[#FAFAF8]">
      {/* Header */}
      <div className="bg-white border-b border-[#E5E3DF] px-6 py-5">
        <div className="flex items-start justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-2xl font-bold text-[#1C1C1E]" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
              Size Matrix
            </h1>
            <p className="text-sm text-[#9CA3AF] mt-0.5" style={{ fontFamily: "'Inter', sans-serif" }}>
              Order 2121 · {sizeMatrix.length} color variants · {grandTotal.toLocaleString()} total units
            </p>
          </div>
          <div className="flex gap-2 items-center">
            {/* REF filter */}
            <div className="flex gap-1">
              <button onClick={() => setFilterRef("all")}
                className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${filterRef === "all" ? "bg-[#0E4D4D] text-white border-[#0E4D4D]" : "border-[#E5E3DF] text-[#6B7280] hover:border-[#0E4D4D]"}`}
                style={{ fontFamily: "'Inter', sans-serif" }}>All</button>
              {refs.map(r => (
                <button key={r} onClick={() => setFilterRef(r)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${filterRef === r ? "bg-[#0E4D4D] text-white border-[#0E4D4D]" : "border-[#E5E3DF] text-[#6B7280] hover:border-[#0E4D4D]"}`}
                  style={{ fontFamily: "'IBM Plex Mono', monospace" }}>REF {r}</button>
              ))}
            </div>
            {/* View toggle */}
            <div className="flex rounded-lg border border-[#E5E3DF] overflow-hidden ml-2">
              {(["visual", "table"] as const).map(v => (
                <button key={v} onClick={() => setView(v)}
                  className={`px-3 py-1.5 text-xs font-medium capitalize transition-colors ${view === v ? "bg-[#0E4D4D] text-white" : "text-[#6B7280] hover:bg-[#F4F3F0]"}`}
                  style={{ fontFamily: "'Inter', sans-serif" }}>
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
              <div key={sz} className="flex items-center gap-2 px-3 py-2 rounded-lg border border-[#E5E3DF]"
                style={{ background: SIZE_COLORS[sz] }}>
                <span className="text-xs font-bold text-[#1C1C1E]" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>{sz}</span>
                <span className="text-sm font-bold text-[#0E4D4D]" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>{val}</span>
                <span className="text-xs text-[#9CA3AF]" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>{pct}%</span>
              </div>
            );
          })}
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#0E4D4D] text-white ml-auto">
            <span className="text-xs font-bold" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>TOTAL</span>
            <span className="text-sm font-bold" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>{grandTotal.toLocaleString()}</span>
            <span className="text-xs text-white/60" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>${grandCost.toLocaleString()}</span>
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
              const refCost = refRows.reduce((s, r) => s + (r.total_cost || 0), 0);
              return (
                <div key={ref} className="bg-white rounded-xl border border-[#E5E3DF] shadow-sm overflow-hidden animate-fade-up">
                  {/* REF header */}
                  <div className="flex items-center gap-4 px-5 py-3 bg-[#F4F9F9] border-b border-[#E5E3DF]">
                    <div className="w-10 h-10 rounded-lg bg-[#0E4D4D] flex items-center justify-center flex-shrink-0">
                      <span className="text-white font-bold text-lg" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>{ref}</span>
                    </div>
                    <div className="flex-1">
                      <div className="font-bold text-[#1C1C1E]" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                        {refProduct?.name.split(" — ")[0] || `REF ${ref}`}
                      </div>
                      <div className="text-xs text-[#9CA3AF]" style={{ fontFamily: "'Inter', sans-serif" }}>
                        {refProduct?.material} · {refProduct?.season}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-[#0E4D4D]" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>{refTotal}</div>
                      <div className="text-xs text-[#9CA3AF]" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>${refCost.toLocaleString()}</div>
                    </div>
                  </div>
                  {/* Color rows */}
                  <div className="divide-y divide-[#F4F3F0]">
                    {refRows.map(row => (
                      <div key={`${ref}-${row.color}`} className="flex items-center gap-4 px-5 py-3 hover:bg-[#FAFAF8] transition-colors">
                        <div className="w-24 flex-shrink-0">
                          <span className="text-sm font-semibold text-[#1C1C1E]" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                            {row.color}
                          </span>
                        </div>
                        <div className="flex-1">
                          <SizePills xs={row.xs} s={row.s} m={row.m} l={row.l} xl={row.xl} xxl={row.xxl} total={row.total} />
                        </div>
                        <div className="flex items-center gap-3 flex-shrink-0">
                          {row.status && <StatusBadge status={row.status} size="sm" />}
                          <span className="text-xs text-[#9CA3AF]" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
                            {row.ship_date}
                          </span>
                          {row.unit_cost && (
                            <span className="text-xs font-medium text-[#6B7280]" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
                              ${row.unit_cost}/u
                            </span>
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
          <div className="bg-white rounded-xl border border-[#E5E3DF] shadow-sm overflow-hidden animate-fade-up">
            <div className="overflow-x-auto">
              <table className="w-full data-table">
                <thead>
                  <tr>
                    <th className="text-left">REF</th>
                    <th className="text-left">Color</th>
                    <th className="text-right" style={{ background: SIZE_COLORS.XS }}>XS</th>
                    <th className="text-right" style={{ background: SIZE_COLORS.S }}>S</th>
                    <th className="text-right" style={{ background: SIZE_COLORS.M }}>M</th>
                    <th className="text-right" style={{ background: SIZE_COLORS.L }}>L</th>
                    <th className="text-right" style={{ background: SIZE_COLORS.XL }}>XL</th>
                    <th className="text-right" style={{ background: SIZE_COLORS.XXL }}>XXL</th>
                    <th className="text-right">Total</th>
                    <th className="text-right">Unit Cost</th>
                    <th className="text-right">Total Cost</th>
                    <th className="text-left">Status</th>
                    <th className="text-left">Ship Date</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((row, i) => (
                    <tr key={`${row.ref}-${row.color}`} className={i % 2 === 0 ? "" : "bg-[#FAFAF8]/60"}>
                      <td>
                        <span className="font-bold text-[#0E4D4D]" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
                          REF {row.ref}
                        </span>
                      </td>
                      <td className="font-semibold text-[#1C1C1E]">{row.color}</td>
                      {[row.xs, row.s, row.m, row.l, row.xl, row.xxl].map((v, si) => (
                        <td key={si} className="text-right" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
                          <span className={v === 0 ? "text-[#D1D5DB]" : "text-[#1C1C1E] font-medium"}>{v}</span>
                        </td>
                      ))}
                      <td className="text-right font-bold text-[#0E4D4D]" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>{row.total}</td>
                      <td className="text-right text-[#6B7280]" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
                        {row.unit_cost ? `$${row.unit_cost}` : "—"}
                      </td>
                      <td className="text-right font-medium text-[#E8533A]" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
                        {row.total_cost ? `$${row.total_cost.toLocaleString()}` : "—"}
                      </td>
                      <td>{row.status ? <StatusBadge status={row.status} size="sm" /> : "—"}</td>
                      <td className="text-[#9CA3AF]" style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11 }}>
                        {row.ship_date || "—"}
                      </td>
                    </tr>
                  ))}
                  {/* Totals row */}
                  <tr className="bg-[#0E4D4D]">
                    <td className="font-bold text-white" colSpan={2} style={{ fontFamily: "'Space Grotesk', sans-serif" }}>GRAND TOTAL</td>
                    {Object.values(totalsBySize).map((v, i) => (
                      <td key={i} className="text-right font-bold text-[#FFD700]" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>{v}</td>
                    ))}
                    <td className="text-right font-bold text-[#FFD700]" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>{grandTotal}</td>
                    <td />
                    <td className="text-right font-bold text-[#FFD700]" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>${grandCost.toLocaleString()}</td>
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
