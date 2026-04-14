// Dashboard — Midnight Neon Theme
// Colors: bg #080C14 · cyan #00D4FF · green #39FF14 · pink #FF2D78 · purple #BF5FFF · yellow #FFE600

import { useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area,
} from "recharts";
import { Package, DollarSign, Warehouse, TrendingUp, Zap, Globe, ShoppingBag, RefreshCw } from "lucide-react";
import { stats, inventory, sizeMatrix, products, categoryColors, NEON, FRSH_LOGO_URL, apiIntegrations } from "@/lib/data";
import StatusBadge from "@/components/StatusBadge";

// ── Chart data ────────────────────────────────────────────────────────────────
const refs = [1,2,3,4,5,6,7,8,9,10,11];
const unitsByRef = refs.map(ref => ({
  name: `REF ${ref}`,
  units: sizeMatrix.filter(r => r.ref === ref).reduce((s, r) => s + r.total, 0),
  cost: sizeMatrix.filter(r => r.ref === ref).reduce((s, r) => s + (r.total_cost || 0), 0),
})).filter(r => r.units > 0);

const sizeDistribution = [
  { name: "XS",  value: sizeMatrix.reduce((s, r) => s + r.xs, 0) },
  { name: "S",   value: sizeMatrix.reduce((s, r) => s + r.s, 0) },
  { name: "M",   value: sizeMatrix.reduce((s, r) => s + r.m, 0) },
  { name: "L",   value: sizeMatrix.reduce((s, r) => s + r.l, 0) },
  { name: "XL",  value: sizeMatrix.reduce((s, r) => s + r.xl, 0) },
  { name: "XXL", value: sizeMatrix.reduce((s, r) => s + r.xxl, 0) },
].filter(d => d.value > 0);

const marginData = products
  .filter((p, i, arr) => arr.findIndex(x => x.name.split(" — ")[0] === p.name.split(" — ")[0]) === i)
  .map(p => ({ name: p.name.split(" — ")[0], cost: p.unit_cost, retail: p.retail_price, margin: p.margin_pct }));

const PIE_COLORS = [NEON.blue, NEON.green, NEON.pink, NEON.yellow, NEON.purple, NEON.orange];

const tooltipStyle = {
  fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, borderRadius: 8,
  border: "1px solid rgba(0,212,255,0.2)",
  background: "#0D1220",
  color: "#F0F4FF",
};

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState<"overview" | "orders" | "inventory" | "integrations">("overview");

  const kpis = [
    { label: "Total Units Ordered",   value: stats.totalOrdered.toLocaleString(),            icon: Package,      color: NEON.blue,   bg: "rgba(0,212,255,0.1)",   sub: "2 orders · 23 variants" },
    { label: "Total Cost (€)",        value: `€${stats.totalCost.toLocaleString()}`,         icon: DollarSign,   color: NEON.yellow, bg: "rgba(255,230,0,0.1)",   sub: "COGS across all REFs" },
    { label: "Retail Potential ($)",  value: `$${Math.round(stats.totalRetailPotential).toLocaleString()}`, icon: TrendingUp, color: NEON.green, bg: "rgba(57,255,20,0.1)", sub: "At full sell-through" },
    { label: "Avg Margin",            value: `${stats.avgMargin.toFixed(1)}%`,               icon: Warehouse,    color: NEON.purple, bg: "rgba(191,95,255,0.1)",  sub: "Across all products" },
    { label: "Product SKUs",          value: stats.numProducts,                              icon: ShoppingBag,  color: NEON.pink,   bg: "rgba(255,45,120,0.1)",  sub: "3 categories" },
    { label: "Color Variants",        value: stats.numColorVariants,                         icon: Zap,          color: NEON.orange, bg: "rgba(255,107,26,0.1)",  sub: "Across all REFs" },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Hero Header */}
      <div className="relative overflow-hidden" style={{ background: "linear-gradient(135deg, #080C14 0%, #0D1628 50%, #0A0F1E 100%)", borderBottom: "1px solid rgba(0,212,255,0.15)" }}>
        {/* Neon grid overlay */}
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
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs" style={{ background: "rgba(57,255,20,0.1)", border: "1px solid rgba(57,255,20,0.2)", color: NEON.green, fontFamily: "'IBM Plex Mono', monospace" }}>
              <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: NEON.green }} />
              LIVE DATA
            </div>
          </div>
        </div>

        {/* Tab nav */}
        <div className="px-6 flex gap-1 pb-0">
          {(["overview", "orders", "inventory", "integrations"] as const).map(tab => (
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
            {/* KPI Grid */}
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
              {/* Units by REF */}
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
                    <Bar dataKey="units" fill={NEON.blue} radius={[4,4,0,0]}
                      style={{ filter: `drop-shadow(0 0 6px ${NEON.blue}80)` }} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Size distribution pie */}
              <div className="bg-card rounded-xl border border-border p-5 animate-fade-up">
                <div className="text-sm font-semibold text-foreground mb-4" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                  Size Distribution
                </div>
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie data={sizeDistribution} cx="50%" cy="50%" innerRadius={55} outerRadius={85}
                      paddingAngle={3} dataKey="value" label={({ name, percent }) => `${name} ${(percent*100).toFixed(0)}%`}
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
                  <Bar dataKey="cost"   name="Unit Cost €"   fill={NEON.pink}   radius={[4,4,0,0]} style={{ filter: `drop-shadow(0 0 4px ${NEON.pink}60)` }} />
                  <Bar dataKey="retail" name="Retail Price $" fill={NEON.green}  radius={[4,4,0,0]} style={{ filter: `drop-shadow(0 0 4px ${NEON.green}60)` }} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Category breakdown */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {Object.entries(
                products.reduce((acc, p) => {
                  if (!acc[p.category]) acc[p.category] = { count: 0, cost: 0, margin: 0 };
                  acc[p.category].count++;
                  acc[p.category].cost += p.unit_cost;
                  acc[p.category].margin += p.margin_pct;
                  return acc;
                }, {} as Record<string, { count: number; cost: number; margin: number }>)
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
                      Avg cost €{(data.cost / data.count).toFixed(2)} · Avg margin {(data.margin / data.count).toFixed(1)}%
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
                  {inventory.slice(0, 15).map((r, i) => (
                    <tr key={`${r.order}-${r.ref}-${r.color}`} className={i % 2 === 0 ? "" : "bg-muted/10"}>
                      <td><span className="text-xs font-bold" style={{ color: NEON.blue, fontFamily: "'IBM Plex Mono', monospace" }}>#{r.order}</span></td>
                      <td><span className="font-bold" style={{ color: NEON.purple, fontFamily: "'IBM Plex Mono', monospace" }}>REF {r.ref}</span></td>
                      <td className="font-medium text-foreground">{r.product}</td>
                      <td className="text-muted-foreground">{r.color}</td>
                      <td className="text-right font-bold" style={{ color: NEON.green, fontFamily: "'IBM Plex Mono', monospace" }}>{r.ordered}</td>
                      <td className="text-right text-muted-foreground" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>€{r.unit_cost}</td>
                      <td className="text-right text-muted-foreground" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>${r.retail}</td>
                      <td><StatusBadge status={r.status} /></td>
                    </tr>
                  ))}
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
                    {inventory.map((r, i) => (
                      <tr key={`${r.order}-${r.ref}-${r.color}`} className={i % 2 === 0 ? "" : "bg-muted/10"}>
                        <td className="font-medium text-foreground">{r.product}</td>
                        <td className="text-muted-foreground">{r.color}</td>
                        <td className="text-right" style={{ color: NEON.blue, fontFamily: "'IBM Plex Mono', monospace" }}>{r.ordered}</td>
                        <td className="text-right" style={{ color: NEON.green, fontFamily: "'IBM Plex Mono', monospace" }}>{r.received}</td>
                        <td className="text-right" style={{ color: NEON.purple, fontFamily: "'IBM Plex Mono', monospace" }}>{r.total_sold}</td>
                        <td className="text-right" style={{ color: NEON.yellow, fontFamily: "'IBM Plex Mono', monospace" }}>{r.in_stock}</td>
                        <td><StatusBadge status={r.status} /></td>
                      </tr>
                    ))}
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
                  Connect POS, inventory, and e-commerce platforms. API keys are stored securely and never exposed.
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {apiIntegrations.map(api => (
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
                    <div className="text-xs text-muted-foreground mb-1" style={{ fontFamily: "'Inter', sans-serif" }}>API Key</div>
                    <div className="flex gap-2">
                      <input
                        type="password"
                        placeholder={api.apiKeyPlaceholder}
                        className="flex-1 px-3 py-2 text-xs rounded-lg border border-border bg-background text-foreground focus:outline-none focus:border-current transition-colors"
                        style={{ fontFamily: "'IBM Plex Mono', monospace", borderColor: "rgba(0,212,255,0.15)" }}
                        readOnly
                      />
                      <button className="px-3 py-2 text-xs rounded-lg font-medium transition-all"
                        style={{
                          background: "rgba(0,212,255,0.1)",
                          color: NEON.blue,
                          border: "1px solid rgba(0,212,255,0.2)",
                          fontFamily: "'Space Grotesk', sans-serif",
                        }}
                        onClick={() => {
                          const toast = document.createElement("div");
                          toast.textContent = `${api.name} integration — coming soon. Contact your admin to configure.`;
                          toast.style.cssText = "position:fixed;bottom:24px;right:24px;background:#0D1220;color:#00D4FF;border:1px solid rgba(0,212,255,0.3);padding:12px 16px;border-radius:10px;font-size:12px;font-family:'IBM Plex Mono',monospace;z-index:9999;animation:fadeIn 0.2s ease";
                          document.body.appendChild(toast);
                          setTimeout(() => toast.remove(), 3000);
                        }}>
                        <RefreshCw size={12} />
                      </button>
                    </div>
                    <a href={api.docsUrl} target="_blank" rel="noopener noreferrer"
                      className="text-xs hover:underline"
                      style={{ color: "rgba(0,212,255,0.5)", fontFamily: "'Inter', sans-serif" }}>
                      View API docs →
                    </a>
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-card rounded-xl border border-border p-5 animate-fade-up"
              style={{ borderColor: "rgba(57,255,20,0.15)" }}>
              <div className="flex items-center gap-3 mb-3">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: "rgba(57,255,20,0.1)" }}>
                  <Zap size={16} style={{ color: NEON.green }} />
                </div>
                <div className="text-sm font-semibold text-foreground" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                  How integrations work
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-muted-foreground" style={{ fontFamily: "'Inter', sans-serif", lineHeight: 1.7 }}>
                <div>
                  <div className="font-semibold mb-1" style={{ color: NEON.blue }}>1. Connect</div>
                  Add your API key from your POS or inventory platform. Keys are encrypted and stored securely — never visible in the UI after saving.
                </div>
                <div>
                  <div className="font-semibold mb-1" style={{ color: NEON.green }}>2. Sync</div>
                  Once connected, sales, stock levels, and received shipments sync automatically every 15 minutes, updating all dashboard KPIs in real time.
                </div>
                <div>
                  <div className="font-semibold mb-1" style={{ color: NEON.purple }}>3. Analyze</div>
                  Channel breakdowns (PR Store, Web, Madrid) populate automatically, enabling sell-through, fill rate, and margin analysis without manual entry.
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
