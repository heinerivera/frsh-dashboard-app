// Product Catalog — Midnight Neon Theme
import { useState, useMemo } from "react";
import { Search } from "lucide-react";
import { useProducts } from "@/data/hooks";
import { NEON, categoryColors } from "@/lib/constants";
import { DEFAULT_EUR_USD, formatUSD, formatEUR, formatPct } from "@/lib/currency";
import { grossMarginPct } from "@shared/stats";
import StatusBadge from "@/components/StatusBadge";

const ALL_CATEGORIES = ["All", "Tops", "Outerwear", "Knitwear"];
// Season options deliberately reduced to "All" — hardcoded SS26/FW26 were
// placeholders against demo data. The real values come from Shopify once
// Part 3 (SeasonCollectionPicker) is implemented against a live store.
const ALL_SEASONS = ["All"];
const ALL_LIFECYCLE = ["All", "Active", "Pre-Launch"];

export default function Catalog() {
  const { data: products, loading } = useProducts();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [season, setSeason] = useState("All");
  const [lifecycle, setLifecycle] = useState("All");

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const q = search.toLowerCase();
      const matchSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.color.toLowerCase().includes(q);
      const matchCat = category === "All" || p.category === category;
      const matchSeason = season === "All" || p.season === season;
      const matchLife = lifecycle === "All" || p.lifecycle === lifecycle;
      return matchSearch && matchCat && matchSeason && matchLife;
    });
  }, [products, search, category, season, lifecycle]);

  const catalogAverages = useMemo(() => {
    if (products.length === 0) return { cost: 0, retail: 0, margin: 0 };
    const cost = products.reduce((s, p) => s + p.unit_cost_eur, 0) / products.length;
    const retail = products.reduce((s, p) => s + p.retail_price_usd, 0) / products.length;
    const margin = products.reduce((s, p) => s + grossMarginPct(p, DEFAULT_EUR_USD), 0) / products.length;
    return { cost, retail, margin };
  }, [products]);

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Header */}
      <div className="bg-card border-b border-border px-6 py-5">
        <div className="flex items-start justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-2xl font-bold text-foreground" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
              Product Catalog
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5" style={{ fontFamily: "'Inter', sans-serif" }}>
              Master registry · 2026 Collection · {products.length} SKUs
            </p>
          </div>
          <div className="flex gap-2 flex-wrap justify-end">
            {ALL_CATEGORIES.slice(1).map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat === category ? "All" : cat)}
                className="px-3 py-1.5 rounded-sm text-xs font-medium border transition-all"
                style={{
                  border: category === cat ? `1px solid ${NEON.blue}` : "1px solid var(--border)",
                  background: category === cat ? NEON.blue : "transparent",
                  color: category === cat ? "#000" : "var(--muted-foreground)",
                  fontFamily: "'Inter', sans-serif",
                }}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Search + filters */}
        <div className="flex gap-3 mt-4 flex-wrap">
          <div className="relative flex-1 min-w-[200px]">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search SKU, name, color…"
              className="w-full pl-9 pr-4 py-2 text-sm rounded-lg border border-border bg-background text-foreground focus:outline-none transition-colors"
              style={{ fontFamily: "'Inter', sans-serif", borderColor: "rgba(0,212,255,0.15)" }}
            />
          </div>
          <select
            value={season}
            onChange={(e) => setSeason(e.target.value)}
            className="px-3 py-2 text-sm rounded-lg border border-border bg-background text-foreground focus:outline-none"
            style={{ fontFamily: "'Inter', sans-serif", borderColor: "rgba(0,212,255,0.15)" }}
          >
            {ALL_SEASONS.map((s) => <option key={s}>{s}</option>)}
          </select>
          <select
            value={lifecycle}
            onChange={(e) => setLifecycle(e.target.value)}
            className="px-3 py-2 text-sm rounded-lg border border-border bg-background text-foreground focus:outline-none"
            style={{ fontFamily: "'Inter', sans-serif", borderColor: "rgba(0,212,255,0.15)" }}
          >
            {ALL_LIFECYCLE.map((l) => <option key={l}>{l}</option>)}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="flex-1 px-6 py-5">
        <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden animate-fade-up">
          <div className="overflow-x-auto">
            <table className="w-full data-table">
              <thead>
                <tr>
                  <th className="text-left">SKU</th>
                  <th className="text-left">Product Name</th>
                  <th className="text-left">Category</th>
                  <th className="text-left">Color</th>
                  <th className="text-left">Material</th>
                  <th className="text-right">Unit Cost €</th>
                  <th className="text-right">Retail $</th>
                  <th className="text-right">Margin</th>
                  <th className="text-left">Season</th>
                  <th className="text-left">Launch</th>
                  <th className="text-left">Status</th>
                  <th className="text-left">Notes</th>
                </tr>
              </thead>
              <tbody>
                {loading && products.length === 0 && (
                  <tr>
                    <td colSpan={12} className="text-center py-12 text-muted-foreground" style={{ fontFamily: "'Inter', sans-serif" }}>
                      Loading catalog…
                    </td>
                  </tr>
                )}
                {filtered.map((p, i) => {
                  const catColor = categoryColors[p.category] || NEON.blue;
                  const marginPct = grossMarginPct(p, DEFAULT_EUR_USD);
                  return (
                    <tr key={p.sku} className={i % 2 === 0 ? "" : "bg-muted/10"}>
                      <td>
                        <span className="font-medium" style={{ color: NEON.blue, fontFamily: "'IBM Plex Mono', monospace", fontSize: 11 }}>
                          {p.sku}
                        </span>
                      </td>
                      <td>
                        <div className="flex items-center gap-2">
                          <div className="w-1 h-8 rounded-full flex-shrink-0" style={{ background: catColor, boxShadow: `0 0 6px ${catColor}60` }} />
                          <span className="font-semibold text-foreground" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                            {p.name}
                          </span>
                        </div>
                      </td>
                      <td>
                        <span className="text-xs font-medium px-2 py-0.5 rounded-sm" style={{
                          background: `${catColor}18`, color: catColor, fontFamily: "'Inter', sans-serif",
                        }}>
                          {p.category}
                        </span>
                      </td>
                      <td className="text-foreground">{p.color}</td>
                      <td className="text-muted-foreground text-xs">{p.material}</td>
                      <td className="text-right font-medium text-foreground" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>{formatEUR(p.unit_cost_eur)}</td>
                      <td className="text-right font-medium" style={{ color: NEON.green, fontFamily: "'IBM Plex Mono', monospace" }}>{formatUSD(p.retail_price_usd, true)}</td>
                      <td className="text-right font-bold" style={{ color: NEON.yellow, fontFamily: "'IBM Plex Mono', monospace" }}>
                        {formatPct(marginPct)}
                      </td>
                      <td>
                        <span className="text-xs font-medium px-2 py-0.5 rounded-sm"
                          style={{ background: "rgba(191,95,255,0.1)", color: NEON.purple, fontFamily: "'IBM Plex Mono', monospace" }}>
                          {p.season}
                        </span>
                      </td>
                      <td className="text-muted-foreground" style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11 }}>{p.launch_date}</td>
                      <td><StatusBadge kind="lifecycle" status={p.lifecycle} /></td>
                      <td className="text-muted-foreground text-xs italic">{p.notes}</td>
                    </tr>
                  );
                })}
                {!loading && filtered.length === 0 && (
                  <tr>
                    <td colSpan={12} className="text-center py-12 text-muted-foreground" style={{ fontFamily: "'Inter', sans-serif" }}>
                      No products match your filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="px-5 py-3 border-t border-border flex items-center justify-between">
            <span className="text-xs text-muted-foreground" style={{ fontFamily: "'Inter', sans-serif" }}>
              Showing {filtered.length} of {products.length} SKUs
            </span>
            <div className="flex gap-4 text-xs text-muted-foreground" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
              <span>Avg Cost: <strong style={{ color: NEON.yellow }}>{formatEUR(catalogAverages.cost)}</strong></span>
              <span>Avg Retail: <strong style={{ color: NEON.green }}>{formatUSD(catalogAverages.retail, true)}</strong></span>
              <span>Avg Margin: <strong style={{ color: NEON.blue }}>{formatPct(catalogAverages.margin)}</strong></span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
