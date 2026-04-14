// Product Catalog page — Clean-Room Operations design
import { useState } from "react";
import { Search, Filter } from "lucide-react";
import { products, categoryColors, statusColors } from "@/lib/data";
import StatusBadge from "@/components/StatusBadge";

const ALL_CATEGORIES = ["All", "Tops", "Outerwear", "Knitwear"];
const ALL_SEASONS = ["All", "SS26", "FW26"];
const ALL_LIFECYCLE = ["All", "Active", "Pre-Launch"];

export default function Catalog() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [season, setSeason] = useState("All");
  const [lifecycle, setLifecycle] = useState("All");

  const filtered = products.filter(p => {
    const q = search.toLowerCase();
    const matchSearch = !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q) || p.color.toLowerCase().includes(q);
    const matchCat = category === "All" || p.category === category;
    const matchSeason = season === "All" || p.season === season;
    const matchLife = lifecycle === "All" || p.lifecycle === lifecycle;
    return matchSearch && matchCat && matchSeason && matchLife;
  });

  return (
    <div className="flex flex-col min-h-screen bg-[#FAFAF8]">
      {/* Header */}
      <div className="bg-white border-b border-[#E5E3DF] px-6 py-5">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-[#1C1C1E]" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
              Product Catalog
            </h1>
            <p className="text-sm text-[#9CA3AF] mt-0.5" style={{ fontFamily: "'Inter', sans-serif" }}>
              Master registry · 2026 Collection · {products.length} SKUs
            </p>
          </div>
          <div className="flex gap-2 flex-wrap justify-end">
            {ALL_CATEGORIES.slice(1).map(cat => (
              <button key={cat} onClick={() => setCategory(cat === category ? "All" : cat)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                  category === cat ? "border-[#0E4D4D] bg-[#0E4D4D] text-white" : "border-[#E5E3DF] text-[#6B7280] hover:border-[#0E4D4D] hover:text-[#0E4D4D]"
                }`}
                style={{ fontFamily: "'Inter', sans-serif" }}>
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Search + filters */}
        <div className="flex gap-3 mt-4 flex-wrap">
          <div className="relative flex-1 min-w-[200px]">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9CA3AF]" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search SKU, name, color…"
              className="w-full pl-9 pr-4 py-2 text-sm rounded-lg border border-[#E5E3DF] bg-[#FAFAF8] focus:outline-none focus:border-[#0E4D4D] focus:ring-1 focus:ring-[#0E4D4D]/20"
              style={{ fontFamily: "'Inter', sans-serif" }}
            />
          </div>
          <select value={season} onChange={e => setSeason(e.target.value)}
            className="px-3 py-2 text-sm rounded-lg border border-[#E5E3DF] bg-[#FAFAF8] text-[#1C1C1E] focus:outline-none focus:border-[#0E4D4D]"
            style={{ fontFamily: "'Inter', sans-serif" }}>
            {ALL_SEASONS.map(s => <option key={s}>{s}</option>)}
          </select>
          <select value={lifecycle} onChange={e => setLifecycle(e.target.value)}
            className="px-3 py-2 text-sm rounded-lg border border-[#E5E3DF] bg-[#FAFAF8] text-[#1C1C1E] focus:outline-none focus:border-[#0E4D4D]"
            style={{ fontFamily: "'Inter', sans-serif" }}>
            {ALL_LIFECYCLE.map(l => <option key={l}>{l}</option>)}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="flex-1 px-6 py-5">
        <div className="bg-white rounded-xl border border-[#E5E3DF] shadow-sm overflow-hidden animate-fade-up">
          <div className="overflow-x-auto">
            <table className="w-full data-table">
              <thead>
                <tr>
                  <th className="text-left">SKU</th>
                  <th className="text-left">Product Name</th>
                  <th className="text-left">Category</th>
                  <th className="text-left">Color</th>
                  <th className="text-left">Material</th>
                  <th className="text-right">Unit Cost</th>
                  <th className="text-right">Retail</th>
                  <th className="text-right">Margin</th>
                  <th className="text-left">Season</th>
                  <th className="text-left">Launch</th>
                  <th className="text-left">Status</th>
                  <th className="text-left">Notes</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p, i) => {
                  const catColor = categoryColors[p.category] || "#0E4D4D";
                  return (
                    <tr key={p.sku} className={i % 2 === 0 ? "" : "bg-[#FAFAF8]/60"}>
                      <td>
                        <span className="font-medium text-[#0E4D4D]" style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11 }}>
                          {p.sku}
                        </span>
                      </td>
                      <td>
                        <div className="flex items-center gap-2">
                          <div className="w-1 h-8 rounded-full flex-shrink-0" style={{ background: catColor }} />
                          <span className="font-semibold text-[#1C1C1E]" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                            {p.name.split(" — ")[0]}
                          </span>
                        </div>
                      </td>
                      <td>
                        <span className="text-xs font-medium px-2 py-0.5 rounded" style={{
                          background: `${catColor}18`, color: catColor, fontFamily: "'Inter', sans-serif"
                        }}>
                          {p.category}
                        </span>
                      </td>
                      <td className="text-[#1C1C1E]">{p.color}</td>
                      <td className="text-[#6B7280] text-xs">{p.material}</td>
                      <td className="text-right font-medium" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>${p.unit_cost}</td>
                      <td className="text-right font-medium text-[#E8533A]" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>${p.retail_price}</td>
                      <td className="text-right font-bold text-[#0E4D4D]" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
                        {p.margin_pct.toFixed(1)}%
                      </td>
                      <td>
                        <span className="text-xs font-medium px-2 py-0.5 rounded bg-[#F4F3F0] text-[#6B7280]"
                          style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
                          {p.season}
                        </span>
                      </td>
                      <td className="text-[#6B7280]" style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11 }}>{p.launch_date}</td>
                      <td><StatusBadge status={p.lifecycle} /></td>
                      <td className="text-[#9CA3AF] text-xs italic">{p.notes}</td>
                    </tr>
                  );
                })}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={12} className="text-center py-12 text-[#9CA3AF]" style={{ fontFamily: "'Inter', sans-serif" }}>
                      No products match your filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="px-5 py-3 border-t border-[#F4F3F0] flex items-center justify-between">
            <span className="text-xs text-[#9CA3AF]" style={{ fontFamily: "'Inter', sans-serif" }}>
              Showing {filtered.length} of {products.length} SKUs
            </span>
            <div className="flex gap-4 text-xs text-[#6B7280]" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
              <span>Avg Cost: <strong className="text-[#0E4D4D]">${(products.reduce((s, p) => s + p.unit_cost, 0) / products.length).toFixed(2)}</strong></span>
              <span>Avg Retail: <strong className="text-[#E8533A]">${(products.reduce((s, p) => s + p.retail_price, 0) / products.length).toFixed(2)}</strong></span>
              <span>Avg Margin: <strong className="text-[#0E4D4D]">{(products.reduce((s, p) => s + p.margin_pct, 0) / products.length).toFixed(1)}%</strong></span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
