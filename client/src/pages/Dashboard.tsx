// Dashboard — Midnight Neon Theme
import { useState, useMemo } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
} from "recharts";
import { Package, Euro, Percent, TrendingUp, Palette, Globe, ShoppingBag, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { useInventory, useProducts, useSizeMatrix } from "@/data/hooks";
import { DEMO_API_INTEGRATIONS } from "@/data/sources/demoData";
import { NEON, FRSH_LOGO_URL, categoryColors } from "@/lib/constants";
import { DEFAULT_EUR_USD, formatEUR, formatUSD, formatPct } from "@/lib/currency";
import { computeStats, grossMarginPct } from "@/lib/stats";
import StatusBadge from "@/components/StatusBadge";

const PIE_COLORS = [NEON.blue, NEON.green, NEON.pink, NEON.yellow, NEON.purple, NEON.orange];

const tooltipStyle = {
  fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, borderRadius: 8,
  border: "1px solid rgba(0,212,255,0.2)",
  background: "#0D1220",
  color: "#F0F4FF",
};

function freshnessLabel(iso: string | undefined): string {
  if (!iso) return "never";
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.round(diffMs / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.round(mins / 60);
  return `${hrs} h ago`;
}

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState<"overview" | "orders" | "inventory" | "integrations">("overview");
  const { data: products, provenance } = useProducts();
  const { data: sizeMatrix } = useSizeMatrix();
  const { data: inventory } = useInventory();

  const stats = useMemo(
    () => computeStats(products, sizeMatrix, inventory, { eurToUsd: DEFAULT_EUR_USD }),
    [products, sizeMatrix, inventory]
  );

  // Chart datasets
  const unitsByRef = useMemo(() => {
    const productByRef = new Map(products.map((p) => [p.ref, p]));
    const grouped = new Map<number, { units: number; cost: number }>();
    for (const r of sizeMatrix) {
      const p = productByRef.get(r.ref);
      const g = grouped.get(r.ref) ?? { units: 0, cost: 0 };
      g.units += r.total;
      g.cost += (p?.unit_cost_eur ?? 0) * r.total;
      grouped.set(r.ref, g);
    }
    return Array.from(grouped.entries())
      .sort(([a], [b]) => a - b)
      .map(([ref, v]) => ({ name: `REF ${ref}`, units: v.units, cost: v.cost }))
      .filter((r) => r.units > 0);
  }, [products, sizeMatrix]);

  const sizeDistribution = useMemo(
    () =>
      [
        { name: "XS",  value: sizeMatrix.reduce((s, r) => s + r.xs, 0) },
        { name: "S",   value: sizeMatrix.reduce((s, r) => s + r.s, 0) },
        { name: "M",   value: sizeMatrix.reduce((s, r) => s + r.m, 0) },
        { name: "L",   value: sizeMatrix.reduce((s, r) => s + r.l, 0) },
        { name: "XL",  value: sizeMatrix.reduce((s, r) => s + r.xl, 0) },
        { name: "XXL", value: sizeMatrix.reduce((s, r) => s + r.xxl, 0) },
      ].filter((d) => d.value > 0),
    [sizeMatrix]
  );

  const marginData = useMemo(() => {
    const seen = new Set<string>();
    return products
      .filter((p) => {
        if (seen.has(p.name)) return false;
        seen.add(p.name);
        return true;
      })
      .map((p) => ({
        name: p.name,
        cost: p.unit_cost_eur,
        retail: p.retail_price_usd,
        margin: grossMarginPct(p, DEFAULT_EUR_USD),
      }));
  }, [products]);

  const kpis = [
    { label: "Total Units Ordered",  value: stats.totalOrdered.toLocaleString(),     icon: Package,    color: NEON.blue,   bg: "rgba(0,212,255,0.1)",   sub: `${new Set(inventory.map((i) => i.order_number)).size} orders · ${stats.numColorVariants} variants` },
    { label: "Total Cost (USD)",     value: formatUSD(stats.totalCostUsd),           icon: Euro,       color: NEON.yellow, bg: "rgba(255,230,0,0.1)",   sub: "COGS across all REFs" },
    { label: "Retail Potential",     value: formatUSD(stats.totalRetailPotentialUsd), icon: TrendingUp, color: NEON.green,  bg: "rgba(57,255,20,0.1)",  sub: "At full sell-through" },
    { label: "Avg Catalog Margin",   value: formatPct(stats.avgCatalogMarginPct),    icon: Percent,    color: NEON.purple, bg: "rgba(191,95,255,0.1)",  sub: "Across all products" },
    { label: "Product SKUs",         value: stats.numProducts,                        icon: ShoppingBag,color: NEON.pink,   bg: "rgba(255,45,120,0.1)",  sub: `${new Set(products.map((p) => p.category)).size} categories` },
    { label: "Color Variants",       value: stats.numColorVariants,                   icon: Palette,    color: NEON.orange, bg: "rgba(255,107,26,0.1)",  sub: "Across all REFs" },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Hero Header */}
      <div className="relative overflow-hidden" style={{ background: "linear-gradient(135deg, #080C14 0%, #0D1628 50%, #0A0F1E 100%)", borderBottom: "1px solid rgba(0,212,255,0.15)" }}>
        <div className="absolute inset-0 pointer-events-none" style={{
          backgroundImage: "linear-gradient(rgba(0,212,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0,212,255,0.03) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }} />
        <div className="relative px-6 py-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <img src={FRSH_LOGO_URL} alt="FRSH Co." className="h-12 w-auto" style={{ filter: "drop-shadow(0 0 12px rgba(0,212,255,0.4))" }} />
            <div>
              <h1 className="text-2xl font-bold" style={{ color: NEON.blue, fontFamily: "'Space Grotesk', sans-serif", textShadow: `0 0 20px ${NEON.blue}60` }}>
                FRSH CO. Dashboard
              </h1>
              <p className="text-sm mt-0.5" style={{ color: "rgba(240,244,255,0.5)", fontFamily: "'IBM Plex Mono', monospace" }}>
                Orders 2120 & 2121 · 2026 Production · SS26 / FW26
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs"
              style={{ background: "rgba(0,212,255,0.08)", border: "1px solid rgba(0,212,255,0.18)", color: NEON.blue, fontFamily: "'IBM Plex Mono', monospace" }}>
              <div className="w-1.5 h-1.5 rounded-full" style={{ background: NEON.blue }} />
              {provenance ? `Source: ${provenance.source} · ${freshnessLabel(provenance.ingested_at)}` : "Source: —"}
            </div>
          </div>
        </div>

        {/* Tab nav */}
        <div className="px-6 flex gap-1 pb-0">
          {(["overview", "orders", "inventory", "integrations"] as const).map((tab) => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className="px-4 py-2.5 text-sm font-medium capitalize transition-all rounded-t-lg"
              style={{
                background: activeTab === tab ? "rgba(0,212,255,0.1)" : "transparent",
                color: activeTab === tab ? NEON.blue : "rgba(240,244,255,0.4)",
                borderBottom: activeTab === tab ? `2px solid ${NEON.blue}` : "2px solid transparent",
                fontFamily: "'Space Grotesk', sans-serif",
              }}>
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="px-6 py-6 space-y-6">
        {/* ── OVERVIEW TAB ── */}
        {activeTab === "overview" && (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
              {kpis.map(({ label, value, icon: Icon, color, bg, sub }) => (
                <div key={label} className="kpi-card group cursor-default" style={{ transition: "all 0.2s" }}>
                  <div className="w-9 h-9 rounded-lg flex items-center justify-center mb-3" style={{ background: bg }}>
                    <Icon size={18} style={{ color }} />
                  </div>
                  <div className="text-xl font-bold mb-0.5" style={{ color, fontFamily: "'IBM Plex Mono', monospace" }}>{value}</div>
                  <div className="text-xs font-medium text-foreground mb-1" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>{label}</div>
                  <div className="text-xs text-muted-foreground" style={{ fontFamily: "'Inter', sans-serif" }}>{sub}</div>
                </div>
              ))}
            </div>

            {/* Charts row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-card rounded-xl border border-border p-5 animate-fade-up">
                <div className="text-sm font-semibold text-foreground mb-4" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                  Units Ordered by REF
                </div>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={unitsByRef} barSize={18}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,212,255,0.06)" />
                    <XAxis dataKey="name" tick={{ fill: "rgba(240,244,255,0.4)", fontSize: 10, fontFamily: "'IBM Plex Mono', monospace" }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: "rgba(240,244,255,0.4)", fontSize: 10, fontFamily: "'IBM Plex Mono', monospace" }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Bar dataKey="units" fill={NEON.blue} radius={[4, 4, 0, 0]}
                      style={{ filter: `drop-shadow(0 0 6px ${NEON.blue}80)` }} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="bg-card rounded-xl border border-border p-5 animate-fade-up">
                <div className="text-sm font-semibold text-foreground mb-4" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                  Size Distribution
                </div>
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie data={sizeDistribution} cx="50%" cy="50%" innerRadius={55} outerRadius={85}
                      paddingAngle={3} dataKey="value" label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}
                      labelLine={false}
                      style={{ fontSize: 11, fontFamily: "'IBM Plex Mono', monospace", fill: "rgba(240,244,255,0.7)" }}>
                      {sizeDistribution.map((_, i) => (
                        <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]}
                          style={{ filter: `drop-shadow(0 0 6px ${PIE_COLORS[i % PIE_COLORS.length]}80)` }} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Margin chart */}
            <div className="bg-card rounded-xl border border-border p-5 animate-fade-up">
              <div className="text-sm font-semibold text-foreground mb-4" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                Cost vs. Retail Price by Product
              </div>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={marginData} barSize={16} barGap={4}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,212,255,0.06)" />
                  <XAxis dataKey="name" tick={{ fill: "rgba(240,244,255,0.4)", fontSize: 10, fontFamily: "'IBM Plex Mono', monospace" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: "rgba(240,244,255,0.4)", fontSize: 10, fontFamily: "'IBM Plex Mono', monospace" }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="cost"   name="Unit Cost €"    fill={NEON.pink}  radius={[4, 4, 0, 0]} style={{ filter: `drop-shadow(0 0 4px ${NEON.pink}60)` }} />
                  <Bar dataKey="retail" name="Retail Price $" fill={NEON.green} radius={[4, 4, 0, 0]} style={{ filter: `drop-shadow(0 0 4px ${NEON.green}60)` }} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Category breakdown */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {Object.entries(
                products.reduce((acc, p) => {
                  if (!acc[p.category]) acc[p.category] = { count: 0, costEur: 0, marginPct: 0 };
                  acc[p.category].count++;
                  acc[p.category].costEur += p.unit_cost_eur;
                  acc[p.category].marginPct += grossMarginPct(p, DEFAULT_EUR_USD);
                  return acc;
                }, {} as Record<string, { count: number; costEur: number; marginPct: number }>)
              ).map(([cat, data]) => {
                const color = categoryColors[cat] || NEON.blue;
                return (
                  <div key={cat} className="bg-card rounded-xl border border-border p-5 animate-fade-up">
                    <div className="flex items-center justify-between mb-3">
                      <div className="text-sm font-semibold text-foreground" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>{cat}</div>
                      <div className="w-2 h-2 rounded-full" style={{ background: color, boxShadow: `0 0 8px ${color}` }} />
                    </div>
                    <div className="text-2xl font-bold mb-1" style={{ color, fontFamily: "'IBM Plex Mono', monospace" }}>
                      {data.count} SKUs
                    </div>
                    <div className="text-xs text-muted-foreground" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
                      Avg cost {formatEUR(data.costEur / data.count)} · Avg margin {formatPct(data.marginPct / data.count)}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* ── ORDERS TAB ── */}
        {activeTab === "orders" && (
          <div className="bg-card rounded-xl border border-border overflow-hidden animate-fade-up">
            <div className="px-5 py-4 border-b border-border flex items-center justify-between">
              <div className="text-sm font-semibold text-foreground" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                Order Lines — 2120 & 2121
              </div>
              <div className="text-xs text-muted-foreground" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
                {inventory.length} lines · {stats.totalOrdered.toLocaleString()} units
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full data-table">
                <thead>
                  <tr>
                    <th className="text-left">Order</th>
                    <th className="text-left">REF</th>
                    <th className="text-left">Product</th>
                    <th className="text-left">Color</th>
                    <th className="text-right">Ordered</th>
                    <th className="text-right">Unit Cost €</th>
                    <th className="text-right">Retail $</th>
                    <th className="text-left">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {inventory.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="text-center py-10 text-muted-foreground" style={{ fontFamily: "'Inter', sans-serif" }}>
                        No order data loaded yet.
                      </td>
                    </tr>
                  ) : (
                    inventory.slice(0, 15).map((r, i) => {
                      const p = products.find((pp) => pp.ref === Number(r.ref));
                      return (
                        <tr key={`${r.order_number}-${r.ref}-${r.color}`} className={i % 2 === 0 ? "" : "bg-muted/10"}>
                          <td><span className="text-xs font-bold" style={{ color: NEON.blue, fontFamily: "'IBM Plex Mono', monospace" }}>#{r.order_number}</span></td>
                          <td><span className="font-bold" style={{ color: NEON.purple, fontFamily: "'IBM Plex Mono', monospace" }}>REF {r.ref}</span></td>
                          <td className="font-medium text-foreground">{r.product_name}</td>
                          <td className="text-muted-foreground">{r.color}</td>
                          <td className="text-right font-bold" style={{ color: NEON.green, fontFamily: "'IBM Plex Mono', monospace" }}>{r.ordered_qty}</td>
                          <td className="text-right text-muted-foreground" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>{p ? formatEUR(p.unit_cost_eur) : "—"}</td>
                          <td className="text-right text-muted-foreground" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>{p ? formatUSD(p.retail_price_usd, true) : "—"}</td>
                          <td><StatusBadge kind="order" status={r.status} /></td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
            {inventory.length > 15 && (
              <div className="px-5 py-3 border-t border-border text-xs text-muted-foreground text-center" style={{ fontFamily: "'Inter', sans-serif" }}>
                Showing 15 of {inventory.length} lines — go to Purchase Orders for full view
              </div>
            )}
          </div>
        )}

        {/* ── INVENTORY TAB ── */}
        {activeTab === "inventory" && (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: "Total Ordered",  value: stats.totalOrdered,  color: NEON.blue },
                { label: "Total Received", value: stats.totalReceived, color: NEON.green },
                { label: "Total Sold",     value: stats.totalSold,     color: NEON.purple },
                { label: "In Stock",       value: stats.totalInStock,  color: NEON.yellow },
              ].map(({ label, value, color }) => (
                <div key={label} className="kpi-card">
                  <div className="text-2xl font-bold" style={{ color, fontFamily: "'IBM Plex Mono', monospace" }}>{value.toLocaleString()}</div>
                  <div className="text-xs text-muted-foreground mt-1" style={{ fontFamily: "'Inter', sans-serif" }}>{label}</div>
                </div>
              ))}
            </div>
            <div className="bg-card rounded-xl border border-border overflow-hidden animate-fade-up">
              <div className="px-5 py-4 border-b border-border">
                <div className="text-sm font-semibold text-foreground" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                  Inventory Status — All Lines
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full data-table">
                  <thead>
                    <tr>
                      <th className="text-left">Product</th>
                      <th className="text-left">Color</th>
                      <th className="text-right">Ordered</th>
                      <th className="text-right">Received</th>
                      <th className="text-right">Sold</th>
                      <th className="text-right">In Stock</th>
                      <th className="text-left">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {inventory.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="text-center py-10 text-muted-foreground" style={{ fontFamily: "'Inter', sans-serif" }}>
                          No inventory data loaded yet.
                        </td>
                      </tr>
                    ) : (
                      inventory.map((r, i) => {
                        const sold = r.channel_sales.pr_store + r.channel_sales.web + r.channel_sales.madrid;
                        const inStock = Math.max(0, r.received_qty - sold - r.seeded_qty - r.faulty_qty);
                        return (
                          <tr key={`${r.order_number}-${r.ref}-${r.color}`} className={i % 2 === 0 ? "" : "bg-muted/10"}>
                            <td className="font-medium text-foreground">{r.product_name}</td>
                            <td className="text-muted-foreground">{r.color}</td>
                            <td className="text-right" style={{ color: NEON.blue, fontFamily: "'IBM Plex Mono', monospace" }}>{r.ordered_qty}</td>
                            <td className="text-right" style={{ color: NEON.green, fontFamily: "'IBM Plex Mono', monospace" }}>{r.received_qty}</td>
                            <td className="text-right" style={{ color: NEON.purple, fontFamily: "'IBM Plex Mono', monospace" }}>{sold}</td>
                            <td className="text-right" style={{ color: NEON.yellow, fontFamily: "'IBM Plex Mono', monospace" }}>{inStock}</td>
                            <td><StatusBadge kind="order" status={r.status} /></td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {/* ── INTEGRATIONS TAB ── */}
        {activeTab === "integrations" && (
          <>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: "rgba(0,212,255,0.1)" }}>
                <Globe size={16} style={{ color: NEON.blue }} />
              </div>
              <div>
                <div className="text-sm font-semibold text-foreground" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                  API Integrations
                </div>
                <div className="text-xs text-muted-foreground" style={{ fontFamily: "'Inter', sans-serif" }}>
                  Connect POS, inventory, and e-commerce platforms. Real integrations land in the next phase.
                </div>
              </div>
            </div>

            <div className="rounded-lg px-4 py-3" style={{ background: "rgba(255,230,0,0.08)", border: "1px solid rgba(255,230,0,0.2)" }}>
              <p className="text-xs" style={{ color: NEON.yellow, fontFamily: "'Inter', sans-serif" }}>
                🚧 Integration layer under construction. Entering keys here has no effect yet — configuration requires the backend that ships in Prompt 2.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {DEMO_API_INTEGRATIONS.map((api) => (
                <div key={api.id} className="bg-card rounded-xl border border-border p-5 animate-fade-up group"
                  style={{ transition: "border-color 0.2s" }}>
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <div className="w-2 h-2 rounded-full" style={{ background: api.logoColor, boxShadow: `0 0 6px ${api.logoColor}` }} />
                        <div className="text-sm font-bold text-foreground" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>{api.name}</div>
                      </div>
                      <div className="text-xs px-2 py-0.5 rounded-full inline-block capitalize"
                        style={{ background: "rgba(191,95,255,0.1)", color: NEON.purple, fontFamily: "'IBM Plex Mono', monospace" }}>
                        {api.type}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs px-2 py-1 rounded-full"
                      style={{
                        background: api.status === "connected" ? "rgba(57,255,20,0.1)" : "rgba(255,230,0,0.08)",
                        color: api.status === "connected" ? NEON.green : "rgba(240,244,255,0.3)",
                        border: `1px solid ${api.status === "connected" ? "rgba(57,255,20,0.2)" : "rgba(240,244,255,0.08)"}`,
                        fontFamily: "'IBM Plex Mono', monospace",
                      }}>
                      <div className="w-1.5 h-1.5 rounded-full" style={{ background: api.status === "connected" ? NEON.green : "rgba(240,244,255,0.2)" }} />
                      {api.status}
                    </div>
                  </div>

                  <p className="text-xs text-muted-foreground mb-4" style={{ fontFamily: "'Inter', sans-serif", lineHeight: 1.6 }}>
                    {api.description}
                  </p>

                  <div className="space-y-2">
                    <button className="w-full px-3 py-2 text-xs rounded-lg font-medium transition-all flex items-center justify-center gap-1"
                      style={{
                        background: "rgba(0,212,255,0.1)",
                        color: NEON.blue,
                        border: "1px solid rgba(0,212,255,0.2)",
                        fontFamily: "'Space Grotesk', sans-serif",
                      }}
                      onClick={() => toast(`${api.name} integration — coming in Prompt 2.`, { description: "Ask your admin to configure once the backend lands." })}>
                      <RefreshCw size={12} /> Configure in Backend
                    </button>
                    <a href={api.docsUrl} target="_blank" rel="noopener noreferrer"
                      className="text-xs hover:underline block"
                      style={{ color: "rgba(0,212,255,0.5)", fontFamily: "'Inter', sans-serif" }}>
                      View API docs →
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
