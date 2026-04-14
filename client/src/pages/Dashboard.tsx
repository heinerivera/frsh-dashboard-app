// FRSH CO Dashboard — FRSH Tienda Madrid design
// Warm stone light / Cave charcoal dark
// FRSH Red accent, walnut bronze secondary

import { useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from "recharts";
import {
  Package, DollarSign, Warehouse, TrendingUp, AlertTriangle,
} from "lucide-react";
import { stats, orders, inventory, sizeMatrix, products, categoryColors } from "@/lib/data";
import StatusBadge from "@/components/StatusBadge";
import { useTheme } from "@/contexts/ThemeContext";

const HERO_IMG = "https://d2xsxph8kpxj0f.cloudfront.net/310519663249583492/NVw7PDKQS4ckS46k3hXjbf/frsh-hero-banner-daxHJpU3CFFubJFwXhi78W.webp";

const unitsByRef = [1, 2, 3, 4].map(ref => ({
  name: `REF ${ref}`,
  units: sizeMatrix.filter(r => r.ref === ref).reduce((s, r) => s + r.total, 0),
}));

const sizeDistribution = [
  { name: "XS", value: sizeMatrix.reduce((s, r) => s + r.xs, 0) },
  { name: "S",  value: sizeMatrix.reduce((s, r) => s + r.s, 0) },
  { name: "M",  value: sizeMatrix.reduce((s, r) => s + r.m, 0) },
  { name: "L",  value: sizeMatrix.reduce((s, r) => s + r.l, 0) },
  { name: "XL", value: sizeMatrix.reduce((s, r) => s + r.xl, 0) },
  { name: "XXL",value: sizeMatrix.reduce((s, r) => s + r.xxl, 0) },
];

const marginData = products
  .filter((p, i, arr) => arr.findIndex(x => x.name.split(" — ")[0] === p.name.split(" — ")[0]) === i)
  .map(p => ({
    name: p.name.split(" — ")[0],
    cost: p.unit_cost,
    retail: p.retail_price,
    margin: p.margin_pct,
  }));

const CHART_COLORS_LIGHT = ["#C8392B", "#8B7355", "#5C6B4A", "#3D5A5A", "#7A6B52", "#B5A898"];
const CHART_COLORS_DARK  = ["#E04535", "#A08B6A", "#6B8060", "#4A7070", "#8B7A60", "#C8B8A8"];

const poStatusData = [
  { name: "Delivered",  value: stats.deliveredPOs,   color: "#3D6B3D", bg: "#D4EDDA" },
  { name: "In Transit", value: stats.inTransitPOs,   color: "#3D5A7A", bg: "#D6E4F0" },
  { name: "Production", value: stats.inProductionPOs,color: "#7A5A2A", bg: "#F5E6C8" },
];

const poStatusDataDark = [
  { name: "Delivered",  value: stats.deliveredPOs,   color: "#6DBF6D", bg: "#1A3A1A" },
  { name: "In Transit", value: stats.inTransitPOs,   color: "#6D9ABF", bg: "#1A2A3A" },
  { name: "Production", value: stats.inProductionPOs,color: "#BF9A4D", bg: "#2E2010" },
];

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState<"overview" | "orders" | "inventory">("overview");
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const CHART_COLORS = isDark ? CHART_COLORS_DARK : CHART_COLORS_LIGHT;
  const poStatus = isDark ? poStatusDataDark : poStatusData;

  const gridColor = isDark ? "rgba(255,255,255,0.06)" : "#E8E4DC";
  const axisColor = isDark ? "rgba(240,237,232,0.35)" : "#9E9890";
  const tooltipStyle = {
    fontFamily: "'Inter', sans-serif",
    fontSize: 12,
    borderRadius: 6,
    border: `1px solid ${isDark ? "rgba(255,255,255,0.1)" : "#DDD8CF"}`,
    background: isDark ? "#1E1B18" : "#F5F2EE",
    color: isDark ? "#F0EDE8" : "#1A1714",
  };

  const kpis = [
    { label: "Total Units Ordered", value: stats.totalUnits.toLocaleString(), sub: "Across 9 SKUs", icon: Package,    color: "var(--frsh-red)", bg: "var(--frsh-red-light)" },
    { label: "Total Order Value",   value: `$${stats.totalOrderValue.toLocaleString()}`, sub: `${orders.length} Purchase Orders`, icon: DollarSign, color: "var(--frsh-bronze)", bg: "var(--frsh-bronze-light)" },
    { label: "Units In Stock",      value: stats.totalInStock.toLocaleString(), sub: `$${stats.totalStockValue.toLocaleString()} value`, icon: Warehouse, color: isDark ? "#6DBF6D" : "#3D6B3D", bg: isDark ? "#1A3A1A" : "#D4EDDA" },
    { label: "Avg. Gross Margin",   value: `${stats.avgMargin.toFixed(1)}%`, sub: "Across all products", icon: TrendingUp, color: isDark ? "#BF9A4D" : "#7A5A2A", bg: isDark ? "#2E2010" : "#F5E6C8" },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Hero Banner */}
      <div className="relative h-44 overflow-hidden flex-shrink-0">
        <img src={HERO_IMG} alt="FRSH CO" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/45 to-transparent" />
        <div className="absolute inset-0 flex flex-col justify-center px-8">
          <div className="text-white/50 text-xs uppercase tracking-widest mb-1" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
            FRSH CO · ORDER 2121
          </div>
          <h1 className="text-white text-3xl font-bold leading-tight" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
            Production Dashboard
          </h1>
          <div className="text-white/65 text-sm mt-1" style={{ fontFamily: "'Inter', sans-serif" }}>
            2026 Season Overview · SS26 / FW26
          </div>
        </div>
        <div className="absolute bottom-0 right-0 flex gap-3 px-6 py-2">
          {poStatus.map(s => (
            <div key={s.name} className="flex items-center gap-1.5 bg-black/40 backdrop-blur-sm rounded-full px-3 py-1">
              <span className="w-2 h-2 rounded-full" style={{ background: s.color }} />
              <span className="text-xs font-medium text-white/80" style={{ fontFamily: "'Inter', sans-serif" }}>
                {s.value} {s.name}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 px-6 py-5">
        {kpis.map(({ label, value, sub, icon: Icon, color, bg }) => (
          <div key={label} className="kpi-card animate-fade-up">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-xs font-medium uppercase tracking-wide mb-1 text-muted-foreground" style={{ fontFamily: "'Inter', sans-serif" }}>
                  {label}
                </div>
                <div className="text-2xl font-bold" style={{ fontFamily: "'Space Grotesk', sans-serif", color }}>
                  {value}
                </div>
                <div className="text-xs text-muted-foreground mt-0.5" style={{ fontFamily: "'Inter', sans-serif" }}>
                  {sub}
                </div>
              </div>
              <div className="w-10 h-10 rounded-sm flex items-center justify-center flex-shrink-0" style={{ background: bg }}>
                <Icon size={18} style={{ color }} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Tab bar */}
      <div className="px-6 flex gap-1 border-b border-border mb-0">
        {(["overview", "orders", "inventory"] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2.5 text-sm font-medium capitalize border-b-2 transition-colors -mb-px ${
              activeTab === tab
                ? "border-[var(--frsh-red)] text-[var(--frsh-red)]"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
            style={{ fontFamily: "'Inter', sans-serif" }}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="flex-1 px-6 py-5">
        {activeTab === "overview" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Units by REF */}
            <div className="lg:col-span-2 bg-card rounded-lg border border-border p-5 shadow-sm animate-fade-up">
              <h3 className="text-base font-bold text-foreground mb-1" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                Units by Reference
              </h3>
              <p className="text-xs text-muted-foreground mb-4" style={{ fontFamily: "'Inter', sans-serif" }}>
                Total production units per product reference
              </p>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={unitsByRef} barSize={40}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fontFamily: "'IBM Plex Mono', monospace", fill: axisColor }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fontFamily: "'IBM Plex Mono', monospace", fill: axisColor }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => [v.toLocaleString(), "Units"]} />
                  <Bar dataKey="units" fill={CHART_COLORS[0]} radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Size Distribution */}
            <div className="bg-card rounded-lg border border-border p-5 shadow-sm animate-fade-up-delay-1">
              <h3 className="text-base font-bold text-foreground mb-1" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                Size Distribution
              </h3>
              <p className="text-xs text-muted-foreground mb-4" style={{ fontFamily: "'Inter', sans-serif" }}>
                Total units across all sizes
              </p>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={sizeDistribution} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" paddingAngle={2}>
                    {sizeDistribution.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} />
                  <Legend iconType="circle" iconSize={8}
                    formatter={(v) => <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, color: axisColor }}>{v}</span>} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Margin by product */}
            <div className="lg:col-span-2 bg-card rounded-lg border border-border p-5 shadow-sm animate-fade-up-delay-2">
              <h3 className="text-base font-bold text-foreground mb-1" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                Margin by Product
              </h3>
              <p className="text-xs text-muted-foreground mb-4" style={{ fontFamily: "'Inter', sans-serif" }}>
                Cost vs. retail price comparison
              </p>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={marginData} barSize={22}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fontFamily: "'IBM Plex Mono', monospace", fill: axisColor }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fontFamily: "'IBM Plex Mono', monospace", fill: axisColor }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={tooltipStyle}
                    formatter={(v: number, name: string) => [name === "margin" ? `${v.toFixed(1)}%` : `$${v}`, name === "margin" ? "Margin" : name === "cost" ? "Unit Cost" : "Retail"]} />
                  <Bar dataKey="cost"   fill={CHART_COLORS[0]} radius={[2, 2, 0, 0]} name="cost" />
                  <Bar dataKey="retail" fill={CHART_COLORS[1]} radius={[2, 2, 0, 0]} name="retail" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Category breakdown */}
            <div className="bg-card rounded-lg border border-border p-5 shadow-sm animate-fade-up-delay-3">
              <h3 className="text-base font-bold text-foreground mb-1" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                Categories
              </h3>
              <p className="text-xs text-muted-foreground mb-4" style={{ fontFamily: "'Inter', sans-serif" }}>
                SKU count by category
              </p>
              <div className="space-y-3">
                {Object.entries(categoryColors).map(([cat, color]) => {
                  const count = products.filter(p => p.category === cat).length;
                  const pct = Math.round((count / products.length) * 100);
                  return (
                    <div key={cat}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium text-foreground" style={{ fontFamily: "'Inter', sans-serif" }}>{cat}</span>
                        <span className="text-xs font-bold" style={{ color, fontFamily: "'IBM Plex Mono', monospace" }}>{count} SKUs</span>
                      </div>
                      <div className="h-2 rounded-full bg-muted overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${pct}%`, background: color }} />
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="mt-4 pt-4 border-t border-border">
                <div className="flex justify-between text-xs text-muted-foreground" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
                  <span>Fill Rate</span>
                  <span className="font-bold" style={{ color: "var(--frsh-red)" }}>{(stats.fillRate * 100).toFixed(0)}%</span>
                </div>
                <div className="h-2 rounded-full bg-muted mt-1.5 overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${stats.fillRate * 100}%`, background: "var(--frsh-red)" }} />
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "orders" && (
          <div className="bg-card rounded-lg border border-border shadow-sm overflow-hidden animate-fade-up">
            <div className="px-5 py-4 border-b border-border flex items-center justify-between">
              <div>
                <h3 className="font-bold text-foreground" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>Purchase Orders</h3>
                <p className="text-xs text-muted-foreground" style={{ fontFamily: "'Inter', sans-serif" }}>9 POs · $12,300 total value</p>
              </div>
              <div className="flex gap-2">
                {poStatus.map(s => (
                  <span key={s.name} className="text-xs px-2.5 py-1 rounded font-medium"
                    style={{ background: s.bg, color: s.color, fontFamily: "'Inter', sans-serif" }}>
                    {s.value} {s.name}
                  </span>
                ))}
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full data-table">
                <thead>
                  <tr>
                    <th className="text-left">PO #</th>
                    <th className="text-left">Date</th>
                    <th className="text-left">Supplier</th>
                    <th className="text-left">Product</th>
                    <th className="text-right">Qty</th>
                    <th className="text-right">Unit Cost</th>
                    <th className="text-right">Total</th>
                    <th className="text-left">ETA</th>
                    <th className="text-left">Status</th>
                    <th className="text-left">Priority</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map(o => (
                    <tr key={o.po_number}>
                      <td><span className="font-medium" style={{ color: "var(--frsh-red)", fontFamily: "'IBM Plex Mono', monospace", fontSize: 12 }}>{o.po_number}</span></td>
                      <td className="text-muted-foreground" style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12 }}>{o.order_date}</td>
                      <td className="font-medium text-foreground">{o.supplier}</td>
                      <td className="text-foreground">{o.product}</td>
                      <td className="text-right font-bold text-foreground" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>{o.qty}</td>
                      <td className="text-right text-muted-foreground" style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12 }}>${o.unit_cost}</td>
                      <td className="text-right font-bold" style={{ color: "var(--frsh-red)", fontFamily: "'IBM Plex Mono', monospace" }}>${o.order_total.toLocaleString()}</td>
                      <td className="text-muted-foreground" style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12 }}>{o.eta}</td>
                      <td><StatusBadge status={o.status} /></td>
                      <td>
                        <span className={`text-xs font-medium px-2 py-0.5 rounded ${o.priority === "High" ? "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400" : "bg-muted text-muted-foreground"}`}
                          style={{ fontFamily: "'Inter', sans-serif" }}>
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
          <div className="bg-card rounded-lg border border-border shadow-sm overflow-hidden animate-fade-up">
            <div className="px-5 py-4 border-b border-border flex items-center justify-between">
              <div>
                <h3 className="font-bold text-foreground" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>Inventory Status</h3>
                <p className="text-xs text-muted-foreground" style={{ fontFamily: "'Inter', sans-serif" }}>
                  {stats.skusNeedingReorder} SKUs need attention
                </p>
              </div>
              {stats.skusNeedingReorder > 0 && (
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium"
                  style={{ background: isDark ? "#2E2010" : "#F5E6C8", color: isDark ? "#BF9A4D" : "#7A5A2A", fontFamily: "'Inter', sans-serif" }}>
                  <AlertTriangle size={13} />
                  {stats.skusNeedingReorder} SKUs need reorder
                </div>
              )}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full data-table">
                <thead>
                  <tr>
                    <th className="text-left">SKU</th>
                    <th className="text-left">Product</th>
                    <th className="text-left">Color</th>
                    <th className="text-right">Ordered</th>
                    <th className="text-right">Received</th>
                    <th className="text-right">Sold</th>
                    <th className="text-right">In Stock</th>
                    <th className="text-right">Reorder Pt.</th>
                    <th className="text-right">Stock Value</th>
                    <th className="text-left">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {inventory.map(item => (
                    <tr key={item.sku}>
                      <td><span className="font-medium" style={{ color: "var(--frsh-red)", fontFamily: "'IBM Plex Mono', monospace", fontSize: 11 }}>{item.sku}</span></td>
                      <td className="font-medium text-foreground">{item.product.split(" — ")[0]}</td>
                      <td className="text-muted-foreground">{item.color}</td>
                      <td className="text-right text-foreground" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>{item.qty_ordered}</td>
                      <td className="text-right text-foreground" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>{item.qty_received}</td>
                      <td className="text-right font-medium" style={{ color: "var(--frsh-red)", fontFamily: "'IBM Plex Mono', monospace" }}>{item.qty_sold}</td>
                      <td className="text-right font-bold" style={{ color: "var(--frsh-bronze)", fontFamily: "'IBM Plex Mono', monospace" }}>{item.qty_in_stock}</td>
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
