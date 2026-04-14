// FRSH CO Dashboard — Brand Logo Palette
// Periwinkle blue #A8B4D4 + Blush beige #E8D5C8

import { useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from "recharts";
import { Package, DollarSign, Warehouse, TrendingUp, AlertTriangle } from "lucide-react";
import { stats, orders, inventory, sizeMatrix, products, categoryColors } from "@/lib/data";
import StatusBadge from "@/components/StatusBadge";
import { useTheme } from "@/contexts/ThemeContext";

const HERO_IMG = "https://d2xsxph8kpxj0f.cloudfront.net/310519663249583492/NVw7PDKQS4ckS46k3hXjbf/frsh-hero-banner-daxHJpU3CFFubJFwXhi78W.webp";

const unitsByRef = [1, 2, 3, 4].map(ref => ({
  name: `REF ${ref}`,
  units: sizeMatrix.filter(r => r.ref === ref).reduce((s, r) => s + r.total, 0),
}));
const sizeDistribution = [
  { name: "XS",  value: sizeMatrix.reduce((s, r) => s + r.xs, 0) },
  { name: "S",   value: sizeMatrix.reduce((s, r) => s + r.s, 0) },
  { name: "M",   value: sizeMatrix.reduce((s, r) => s + r.m, 0) },
  { name: "L",   value: sizeMatrix.reduce((s, r) => s + r.l, 0) },
  { name: "XL",  value: sizeMatrix.reduce((s, r) => s + r.xl, 0) },
  { name: "XXL", value: sizeMatrix.reduce((s, r) => s + r.xxl, 0) },
];
const marginData = products
  .filter((p, i, arr) => arr.findIndex(x => x.name.split(" — ")[0] === p.name.split(" — ")[0]) === i)
  .map(p => ({ name: p.name.split(" — ")[0], cost: p.unit_cost, retail: p.retail_price, margin: p.margin_pct }));

const CHART_LIGHT = ["#8A96BC", "#C9B5A8", "#6A8A9A", "#9A8AB0", "#7A9A7A", "#B0A890"];
const CHART_DARK  = ["#A8B4D4", "#E8D5C8", "#80A8B8", "#B8A8D0", "#90B890", "#C8C0A8"];

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState<"overview" | "orders" | "inventory">("overview");
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const COLORS = isDark ? CHART_DARK : CHART_LIGHT;

  const gridColor   = isDark ? "rgba(168,180,212,0.08)" : "rgba(138,150,188,0.12)";
  const axisColor   = isDark ? "rgba(237,232,228,0.35)" : "#9A9AB0";
  const tooltipStyle = {
    fontFamily: "'Inter', sans-serif", fontSize: 12, borderRadius: 8,
    border: `1px solid ${isDark ? "rgba(168,180,212,0.15)" : "#DDD0C8"}`,
    background: isDark ? "#1E2340" : "#FBF8F6",
    color: isDark ? "#EDE8E4" : "#2A2E45",
  };

  const poStatusLight = [
    { name: "Delivered",  value: stats.deliveredPOs,    color: "#3A4A7A", bg: "#DDE5F5" },
    { name: "In Transit", value: stats.inTransitPOs,    color: "#5A6898", bg: "#EEF0F8" },
    { name: "Production", value: stats.inProductionPOs, color: "#7A5A48", bg: "#F5EDE8" },
  ];
  const poStatusDark = [
    { name: "Delivered",  value: stats.deliveredPOs,    color: "#A8B4D4", bg: "#1E2A4A" },
    { name: "In Transit", value: stats.inTransitPOs,    color: "#8A96BC", bg: "#1A2038" },
    { name: "Production", value: stats.inProductionPOs, color: "#C9B5A8", bg: "#2A1E18" },
  ];
  const poStatus = isDark ? poStatusDark : poStatusLight;

  const kpis = [
    { label: "Total Units Ordered", value: stats.totalUnits.toLocaleString(),          sub: "Across 9 SKUs",                icon: Package,     color: "var(--frsh-primary)",    bg: "var(--frsh-primary-light)" },
    { label: "Total Order Value",   value: `$${stats.totalOrderValue.toLocaleString()}`, sub: `${orders.length} Purchase Orders`, icon: DollarSign,  color: "var(--frsh-secondary-deep)", bg: "var(--frsh-secondary-light)" },
    { label: "Units In Stock",      value: stats.totalInStock.toLocaleString(),         sub: `$${stats.totalStockValue.toLocaleString()} value`, icon: Warehouse,   color: isDark ? "#90B890" : "#3A6A3A", bg: isDark ? "#1A2A1A" : "#D8EDD8" },
    { label: "Avg. Gross Margin",   value: `${stats.avgMargin.toFixed(1)}%`,            sub: "Across all products",          icon: TrendingUp,  color: isDark ? "#B8A8D0" : "#6A4A8A", bg: isDark ? "#221A2A" : "#EDE0F5" },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Hero */}
      <div className="relative h-44 overflow-hidden flex-shrink-0">
        <img src={HERO_IMG} alt="FRSH CO" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-transparent" />
        <div className="absolute inset-0 flex flex-col justify-center px-8">
          <div className="text-white/50 text-xs uppercase tracking-widest mb-1" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
            frsh. · ORDER 2121
          </div>
          <h1 className="text-white text-3xl font-bold leading-tight" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
            Production Dashboard
          </h1>
          <div className="text-white/65 text-sm mt-1">2026 Season Overview · SS26 / FW26</div>
        </div>
        <div className="absolute bottom-0 right-0 flex gap-3 px-6 py-2">
          {poStatus.map(s => (
            <div key={s.name} className="flex items-center gap-1.5 bg-black/40 backdrop-blur-sm rounded-full px-3 py-1">
              <span className="w-2 h-2 rounded-full" style={{ background: isDark ? s.color : "#A8B4D4" }} />
              <span className="text-xs font-medium text-white/80">{s.value} {s.name}</span>
            </div>
          ))}
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 px-6 py-5">
        {kpis.map(({ label, value, sub, icon: Icon, color, bg }) => (
          <div key={label} className="kpi-card animate-fade-up">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-xs font-medium uppercase tracking-wide mb-1 text-muted-foreground" style={{ fontFamily: "'Inter', sans-serif" }}>{label}</div>
                <div className="text-2xl font-bold" style={{ fontFamily: "'Space Grotesk', sans-serif", color }}>{value}</div>
                <div className="text-xs text-muted-foreground mt-0.5">{sub}</div>
              </div>
              <div className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: bg }}>
                <Icon size={18} style={{ color }} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="px-6 flex gap-1 border-b border-border mb-0">
        {(["overview", "orders", "inventory"] as const).map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`px-4 py-2.5 text-sm font-medium capitalize border-b-2 transition-colors -mb-px`}
            style={{
              borderColor: activeTab === tab ? "var(--frsh-primary)" : "transparent",
              color: activeTab === tab ? "var(--frsh-primary)" : "var(--muted-foreground)",
              fontFamily: "'Inter', sans-serif",
            }}>
            {tab}
          </button>
        ))}
      </div>

      <div className="flex-1 px-6 py-5">
        {activeTab === "overview" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Units by REF */}
            <div className="lg:col-span-2 bg-card rounded-xl border border-border p-5 shadow-sm animate-fade-up">
              <h3 className="text-base font-bold text-foreground mb-1" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>Units by Reference</h3>
              <p className="text-xs text-muted-foreground mb-4">Total production units per product reference</p>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={unitsByRef} barSize={40}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fontFamily: "'IBM Plex Mono', monospace", fill: axisColor }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fontFamily: "'IBM Plex Mono', monospace", fill: axisColor }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => [v.toLocaleString(), "Units"]} />
                  <Bar dataKey="units" fill={COLORS[0]} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Size Distribution */}
            <div className="bg-card rounded-xl border border-border p-5 shadow-sm animate-fade-up-delay-1">
              <h3 className="text-base font-bold text-foreground mb-1" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>Size Distribution</h3>
              <p className="text-xs text-muted-foreground mb-4">Total units across all sizes</p>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={sizeDistribution} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" paddingAngle={2}>
                    {sizeDistribution.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} />
                  <Legend iconType="circle" iconSize={8}
                    formatter={(v) => <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, color: axisColor }}>{v}</span>} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Margin by product */}
            <div className="lg:col-span-2 bg-card rounded-xl border border-border p-5 shadow-sm animate-fade-up-delay-2">
              <h3 className="text-base font-bold text-foreground mb-1" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>Margin by Product</h3>
              <p className="text-xs text-muted-foreground mb-4">Cost vs. retail price comparison</p>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={marginData} barSize={22}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fontFamily: "'IBM Plex Mono', monospace", fill: axisColor }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fontFamily: "'IBM Plex Mono', monospace", fill: axisColor }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={tooltipStyle} formatter={(v: number, name: string) => [name === "margin" ? `${v.toFixed(1)}%` : `$${v}`, name === "margin" ? "Margin" : name === "cost" ? "Unit Cost" : "Retail"]} />
                  <Bar dataKey="cost"   fill={COLORS[0]} radius={[2, 2, 0, 0]} name="cost" />
                  <Bar dataKey="retail" fill={COLORS[1]} radius={[2, 2, 0, 0]} name="retail" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Categories */}
            <div className="bg-card rounded-xl border border-border p-5 shadow-sm animate-fade-up-delay-3">
              <h3 className="text-base font-bold text-foreground mb-1" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>Categories</h3>
              <p className="text-xs text-muted-foreground mb-4">SKU count by category</p>
              <div className="space-y-3">
                {Object.entries(categoryColors).map(([cat, color]) => {
                  const count = products.filter(p => p.category === cat).length;
                  const pct = Math.round((count / products.length) * 100);
                  return (
                    <div key={cat}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium text-foreground">{cat}</span>
                        <span className="text-xs font-bold" style={{ color: "var(--frsh-primary)", fontFamily: "'IBM Plex Mono', monospace" }}>{count} SKUs</span>
                      </div>
                      <div className="h-2 rounded-full bg-muted overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${pct}%`, background: "var(--frsh-primary)" }} />
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="mt-4 pt-4 border-t border-border">
                <div className="flex justify-between text-xs text-muted-foreground" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
                  <span>Fill Rate</span>
                  <span className="font-bold" style={{ color: "var(--frsh-primary)" }}>{(stats.fillRate * 100).toFixed(0)}%</span>
                </div>
                <div className="h-2 rounded-full bg-muted mt-1.5 overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${stats.fillRate * 100}%`, background: "var(--frsh-primary)" }} />
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "orders" && (
          <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden animate-fade-up">
            <div className="px-5 py-4 border-b border-border flex items-center justify-between">
              <div>
                <h3 className="font-bold text-foreground" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>Purchase Orders</h3>
                <p className="text-xs text-muted-foreground">9 POs · $12,300 total value</p>
              </div>
              <div className="flex gap-2">
                {poStatus.map(s => (
                  <span key={s.name} className="text-xs px-2.5 py-1 rounded font-medium"
                    style={{ background: s.bg, color: s.color }}>
                    {s.value} {s.name}
                  </span>
                ))}
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full data-table">
                <thead><tr>
                  <th className="text-left">PO #</th><th className="text-left">Date</th>
                  <th className="text-left">Supplier</th><th className="text-left">Product</th>
                  <th className="text-right">Qty</th><th className="text-right">Unit Cost</th>
                  <th className="text-right">Total</th><th className="text-left">ETA</th>
                  <th className="text-left">Status</th><th className="text-left">Priority</th>
                </tr></thead>
                <tbody>
                  {orders.map(o => (
                    <tr key={o.po_number}>
                      <td><span className="font-medium" style={{ color: "var(--frsh-primary)", fontFamily: "'IBM Plex Mono', monospace", fontSize: 12 }}>{o.po_number}</span></td>
                      <td className="text-muted-foreground" style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12 }}>{o.order_date}</td>
                      <td className="font-medium text-foreground">{o.supplier}</td>
                      <td className="text-foreground">{o.product}</td>
                      <td className="text-right font-bold text-foreground" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>{o.qty}</td>
                      <td className="text-right text-muted-foreground" style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12 }}>${o.unit_cost}</td>
                      <td className="text-right font-bold" style={{ color: "var(--frsh-primary)", fontFamily: "'IBM Plex Mono', monospace" }}>${o.order_total.toLocaleString()}</td>
                      <td className="text-muted-foreground" style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12 }}>{o.eta}</td>
                      <td><StatusBadge status={o.status} /></td>
                      <td>
                        <span className="text-xs font-medium px-2 py-0.5 rounded"
                          style={{ background: o.priority === "High" ? (isDark ? "#2A1818" : "#F5E0E0") : "var(--muted)", color: o.priority === "High" ? (isDark ? "#D48A8A" : "#7A3A3A") : "var(--muted-foreground)" }}>
                          {o.priority}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === "inventory" && (
          <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden animate-fade-up">
            <div className="px-5 py-4 border-b border-border flex items-center justify-between">
              <div>
                <h3 className="font-bold text-foreground" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>Inventory Status</h3>
                <p className="text-xs text-muted-foreground">{stats.skusNeedingReorder} SKUs need attention</p>
              </div>
              {stats.skusNeedingReorder > 0 && (
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium"
                  style={{ background: isDark ? "#2A1E18" : "#F5EDE8", color: isDark ? "#C9B5A8" : "#7A5A48" }}>
                  <AlertTriangle size={13} />
                  {stats.skusNeedingReorder} SKUs need reorder
                </div>
              )}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full data-table">
                <thead><tr>
                  <th className="text-left">SKU</th><th className="text-left">Product</th>
                  <th className="text-left">Color</th><th className="text-right">Ordered</th>
                  <th className="text-right">Received</th><th className="text-right">Sold</th>
                  <th className="text-right">In Stock</th><th className="text-right">Reorder Pt.</th>
                  <th className="text-right">Stock Value</th><th className="text-left">Status</th>
                </tr></thead>
                <tbody>
                  {inventory.map(item => (
                    <tr key={item.sku}>
                      <td><span className="font-medium" style={{ color: "var(--frsh-primary)", fontFamily: "'IBM Plex Mono', monospace", fontSize: 11 }}>{item.sku}</span></td>
                      <td className="font-medium text-foreground">{item.product.split(" — ")[0]}</td>
                      <td className="text-muted-foreground">{item.color}</td>
                      <td className="text-right text-foreground" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>{item.qty_ordered}</td>
                      <td className="text-right text-foreground" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>{item.qty_received}</td>
                      <td className="text-right font-medium" style={{ color: "var(--frsh-secondary-deep)", fontFamily: "'IBM Plex Mono', monospace" }}>{item.qty_sold}</td>
                      <td className="text-right font-bold" style={{ color: "var(--frsh-primary)", fontFamily: "'IBM Plex Mono', monospace" }}>{item.qty_in_stock}</td>
                      <td className="text-right text-muted-foreground" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>{item.reorder_point}</td>
                      <td className="text-right font-medium text-foreground" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>${(item.stock_value || 0).toLocaleString()}</td>
                      <td><StatusBadge status={item.status || "—"} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
