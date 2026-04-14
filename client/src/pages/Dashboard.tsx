// FRSH CO Dashboard — Clean-Room Operations
// Design: Space Grotesk headings, Inter body, IBM Plex Mono data
// Teal primary, Coral accent, warm white background

import { useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, LineChart, Line, AreaChart, Area,
} from "recharts";
import {
  Package, ShoppingCart, Warehouse, TrendingUp,
  AlertTriangle, CheckCircle, Clock, DollarSign,
} from "lucide-react";
import { stats, orders, inventory, sizeMatrix, products, categoryColors } from "@/lib/data";
import StatusBadge from "@/components/StatusBadge";

const HERO_IMG = "https://d2xsxph8kpxj0f.cloudfront.net/310519663249583492/NVw7PDKQS4ckS46k3hXjbf/frsh-hero-banner-daxHJpU3CFFubJFwXhi78W.webp";

// Derived chart data
const unitsByRef = [1, 2, 3, 4].map(ref => ({
  name: `REF ${ref}`,
  units: sizeMatrix.filter(r => r.ref === ref).reduce((s, r) => s + r.total, 0),
  cost: sizeMatrix.filter(r => r.ref === ref).reduce((s, r) => s + (r.total_cost || 0), 0),
}));

const sizeDistribution = [
  { name: "XS", value: sizeMatrix.reduce((s, r) => s + r.xs, 0) },
  { name: "S", value: sizeMatrix.reduce((s, r) => s + r.s, 0) },
  { name: "M", value: sizeMatrix.reduce((s, r) => s + r.m, 0) },
  { name: "L", value: sizeMatrix.reduce((s, r) => s + r.l, 0) },
  { name: "XL", value: sizeMatrix.reduce((s, r) => s + r.xl, 0) },
  { name: "XXL", value: sizeMatrix.reduce((s, r) => s + r.xxl, 0) },
];

const categoryData = Object.entries(
  products.reduce((acc, p) => {
    acc[p.category] = (acc[p.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>)
).map(([name, value]) => ({ name, value }));

const PIE_COLORS = ["#0E4D4D", "#E8533A", "#4A6741", "#7C3D2E", "#1A6B6B", "#C4A35A"];

const marginData = products.filter((p, i, arr) =>
  arr.findIndex(x => x.name.split(" — ")[0] === p.name.split(" — ")[0]) === i
).map(p => ({
  name: p.name.replace(" — REF 1", "").replace(" — REF 2", "").replace(" — REF 3", "").replace(" — REF 4", ""),
  margin: p.margin_pct,
  cost: p.unit_cost,
  retail: p.retail_price,
}));

const kpis = [
  {
    label: "Total Units Ordered",
    value: stats.totalUnits.toLocaleString(),
    sub: "Across 9 SKUs",
    icon: Package,
    color: "#0E4D4D",
    bg: "#E8F4F4",
    delay: "animate-fade-up-delay-1",
  },
  {
    label: "Total Order Value",
    value: `$${stats.totalOrderValue.toLocaleString()}`,
    sub: `${orders.length} Purchase Orders`,
    icon: DollarSign,
    color: "#E8533A",
    bg: "#FEF0ED",
    delay: "animate-fade-up-delay-2",
  },
  {
    label: "Units In Stock",
    value: stats.totalInStock.toLocaleString(),
    sub: `$${stats.totalStockValue.toLocaleString()} stock value`,
    icon: Warehouse,
    color: "#4A6741",
    bg: "#EEF5EC",
    delay: "animate-fade-up-delay-3",
  },
  {
    label: "Avg. Gross Margin",
    value: `${stats.avgMargin.toFixed(1)}%`,
    sub: "Across all products",
    icon: TrendingUp,
    color: "#7C3D2E",
    bg: "#F9EDE9",
    delay: "animate-fade-up-delay-4",
  },
];

const poStatusData = [
  { name: "Delivered", value: stats.deliveredPOs, color: "#065F46", bg: "#D1FAE5" },
  { name: "In Transit", value: stats.inTransitPOs, color: "#1E40AF", bg: "#DBEAFE" },
  { name: "Production", value: stats.inProductionPOs, color: "#92400E", bg: "#FEF3C7" },
];

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState<"overview" | "orders" | "inventory">("overview");

  return (
    <div className="flex flex-col min-h-screen bg-[#FAFAF8]">
      {/* Hero Banner */}
      <div className="relative h-44 overflow-hidden flex-shrink-0">
        <img src={HERO_IMG} alt="FRSH CO" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0E4D4D]/80 via-[#0E4D4D]/50 to-transparent" />
        <div className="absolute inset-0 flex flex-col justify-center px-8">
          <div className="text-white/60 text-xs uppercase tracking-widest mb-1" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
            FRSH CO · ORDER 2121
          </div>
          <h1 className="text-white text-3xl font-bold leading-tight" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
            Production Dashboard
          </h1>
          <div className="text-white/70 text-sm mt-1" style={{ fontFamily: "'Inter', sans-serif" }}>
            2026 Season Overview · SS26 / FW26
          </div>
        </div>
        {/* Status strip */}
        <div className="absolute bottom-0 right-0 flex gap-3 px-6 py-2">
          {poStatusData.map(s => (
            <div key={s.name} className="flex items-center gap-1.5 bg-white/90 backdrop-blur-sm rounded-full px-3 py-1">
              <span className="w-2 h-2 rounded-full" style={{ background: s.color }} />
              <span className="text-xs font-medium text-gray-700" style={{ fontFamily: "'Inter', sans-serif" }}>
                {s.value} {s.name}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 px-6 py-5">
        {kpis.map(({ label, value, sub, icon: Icon, color, bg, delay }) => (
          <div key={label} className={`kpi-card ${delay}`}>
            <div className="flex items-start justify-between">
              <div>
                <div className="text-xs font-medium text-[#6B7280] uppercase tracking-wide mb-1"
                  style={{ fontFamily: "'Inter', sans-serif" }}>
                  {label}
                </div>
                <div className="text-2xl font-bold text-[#1C1C1E]"
                  style={{ fontFamily: "'Space Grotesk', sans-serif", color }}>
                  {value}
                </div>
                <div className="text-xs text-[#9CA3AF] mt-0.5" style={{ fontFamily: "'Inter', sans-serif" }}>
                  {sub}
                </div>
              </div>
              <div className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: bg }}>
                <Icon size={18} style={{ color }} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Tab bar */}
      <div className="px-6 flex gap-1 border-b border-[#E5E3DF] mb-0">
        {(["overview", "orders", "inventory"] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2.5 text-sm font-medium capitalize border-b-2 transition-colors -mb-px
              ${activeTab === tab
                ? "border-[#0E4D4D] text-[#0E4D4D]"
                : "border-transparent text-[#6B7280] hover:text-[#1C1C1E]"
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
            {/* Units by REF bar chart */}
            <div className="lg:col-span-2 bg-white rounded-xl border border-[#E5E3DF] p-5 shadow-sm animate-fade-up">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-base font-bold text-[#1C1C1E]" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                    Units by Reference
                  </h3>
                  <p className="text-xs text-[#9CA3AF]" style={{ fontFamily: "'Inter', sans-serif" }}>
                    Total production units per product reference
                  </p>
                </div>
              </div>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={unitsByRef} barSize={40}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F4F3F0" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fontFamily: "'IBM Plex Mono', monospace", fill: "#6B7280" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fontFamily: "'IBM Plex Mono', monospace", fill: "#9CA3AF" }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ fontFamily: "'Inter', sans-serif", fontSize: 12, borderRadius: 8, border: "1px solid #E5E3DF" }}
                    formatter={(v: number) => [v.toLocaleString(), "Units"]}
                  />
                  <Bar dataKey="units" fill="#0E4D4D" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Size Distribution pie */}
            <div className="bg-white rounded-xl border border-[#E5E3DF] p-5 shadow-sm animate-fade-up-delay-1">
              <h3 className="text-base font-bold text-[#1C1C1E] mb-1" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                Size Distribution
              </h3>
              <p className="text-xs text-[#9CA3AF] mb-4" style={{ fontFamily: "'Inter', sans-serif" }}>
                Total units across all sizes
              </p>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={sizeDistribution} cx="50%" cy="50%" innerRadius={50} outerRadius={80}
                    dataKey="value" paddingAngle={2}>
                    {sizeDistribution.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ fontFamily: "'Inter', sans-serif", fontSize: 12, borderRadius: 8 }} />
                  <Legend iconType="circle" iconSize={8}
                    formatter={(v) => <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11 }}>{v}</span>} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Margin by product */}
            <div className="lg:col-span-2 bg-white rounded-xl border border-[#E5E3DF] p-5 shadow-sm animate-fade-up-delay-2">
              <h3 className="text-base font-bold text-[#1C1C1E] mb-1" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                Margin by Product
              </h3>
              <p className="text-xs text-[#9CA3AF] mb-4" style={{ fontFamily: "'Inter', sans-serif" }}>
                Cost vs. retail price and gross margin %
              </p>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={marginData} barSize={24}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F4F3F0" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fontFamily: "'IBM Plex Mono', monospace", fill: "#6B7280" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fontFamily: "'IBM Plex Mono', monospace", fill: "#9CA3AF" }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ fontFamily: "'Inter', sans-serif", fontSize: 12, borderRadius: 8 }}
                    formatter={(v: number, name: string) => [
                      name === "margin" ? `${v.toFixed(1)}%` : `$${v}`,
                      name === "margin" ? "Margin" : name === "cost" ? "Unit Cost" : "Retail"
                    ]} />
                  <Bar dataKey="cost" fill="#0E4D4D" radius={[2, 2, 0, 0]} name="cost" />
                  <Bar dataKey="retail" fill="#E8533A" radius={[2, 2, 0, 0]} name="retail" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Category breakdown */}
            <div className="bg-white rounded-xl border border-[#E5E3DF] p-5 shadow-sm animate-fade-up-delay-3">
              <h3 className="text-base font-bold text-[#1C1C1E] mb-1" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                Categories
              </h3>
              <p className="text-xs text-[#9CA3AF] mb-4" style={{ fontFamily: "'Inter', sans-serif" }}>
                SKU count by category
              </p>
              <div className="space-y-3">
                {Object.entries(categoryColors).map(([cat, color]) => {
                  const count = products.filter(p => p.category === cat).length;
                  const pct = Math.round((count / products.length) * 100);
                  return (
                    <div key={cat}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium text-[#1C1C1E]" style={{ fontFamily: "'Inter', sans-serif" }}>{cat}</span>
                        <span className="text-xs font-bold" style={{ color, fontFamily: "'IBM Plex Mono', monospace" }}>{count} SKUs</span>
                      </div>
                      <div className="h-2 rounded-full bg-[#F4F3F0] overflow-hidden">
                        <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, background: color }} />
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="mt-4 pt-4 border-t border-[#F4F3F0]">
                <div className="flex justify-between text-xs text-[#9CA3AF]" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
                  <span>Fill Rate</span>
                  <span className="font-bold text-[#0E4D4D]">{(stats.fillRate * 100).toFixed(0)}%</span>
                </div>
                <div className="h-2 rounded-full bg-[#F4F3F0] mt-1.5 overflow-hidden">
                  <div className="h-full rounded-full bg-[#0E4D4D]" style={{ width: `${stats.fillRate * 100}%` }} />
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "orders" && (
          <div className="bg-white rounded-xl border border-[#E5E3DF] shadow-sm overflow-hidden animate-fade-up">
            <div className="px-5 py-4 border-b border-[#F4F3F0] flex items-center justify-between">
              <div>
                <h3 className="font-bold text-[#1C1C1E]" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>Purchase Orders</h3>
                <p className="text-xs text-[#9CA3AF]" style={{ fontFamily: "'Inter', sans-serif" }}>9 POs · $12,300 total value</p>
              </div>
              <div className="flex gap-2">
                {poStatusData.map(s => (
                  <span key={s.name} className="text-xs px-2.5 py-1 rounded-full font-medium"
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
                  {orders.map((o) => (
                    <tr key={o.po_number}>
                      <td>
                        <span className="font-medium text-[#0E4D4D]" style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12 }}>
                          {o.po_number}
                        </span>
                      </td>
                      <td className="text-[#6B7280]" style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12 }}>{o.order_date}</td>
                      <td className="text-[#1C1C1E] font-medium">{o.supplier}</td>
                      <td className="text-[#1C1C1E]">{o.product}</td>
                      <td className="text-right font-bold text-[#1C1C1E]" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>{o.qty}</td>
                      <td className="text-right text-[#6B7280]" style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12 }}>${o.unit_cost}</td>
                      <td className="text-right font-bold text-[#0E4D4D]" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>${o.order_total.toLocaleString()}</td>
                      <td className="text-[#6B7280]" style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12 }}>{o.eta}</td>
                      <td><StatusBadge status={o.status} /></td>
                      <td>
                        <span className={`text-xs font-medium px-2 py-0.5 rounded ${o.priority === "High" ? "bg-[#FEE2E2] text-[#991B1B]" : "bg-[#F4F3F0] text-[#6B7280]"}`}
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
          <div className="bg-white rounded-xl border border-[#E5E3DF] shadow-sm overflow-hidden animate-fade-up">
            <div className="px-5 py-4 border-b border-[#F4F3F0] flex items-center justify-between">
              <div>
                <h3 className="font-bold text-[#1C1C1E]" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>Inventory Status</h3>
                <p className="text-xs text-[#9CA3AF]" style={{ fontFamily: "'Inter', sans-serif" }}>
                  {stats.skusNeedingReorder} SKUs need attention
                </p>
              </div>
              <div className="flex items-center gap-2">
                {stats.skusNeedingReorder > 0 && (
                  <div className="flex items-center gap-1.5 bg-[#FEF3C7] text-[#92400E] px-3 py-1.5 rounded-lg text-xs font-medium"
                    style={{ fontFamily: "'Inter', sans-serif" }}>
                    <AlertTriangle size={13} />
                    {stats.skusNeedingReorder} SKUs need reorder
                  </div>
                )}
              </div>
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
                  {inventory.map((item) => (
                    <tr key={item.sku}>
                      <td>
                        <span className="text-[#0E4D4D] font-medium" style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11 }}>
                          {item.sku}
                        </span>
                      </td>
                      <td className="font-medium text-[#1C1C1E]">{item.product.split(" — ")[0]}</td>
                      <td className="text-[#6B7280]">{item.color}</td>
                      <td className="text-right" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>{item.qty_ordered}</td>
                      <td className="text-right" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>{item.qty_received}</td>
                      <td className="text-right text-[#E8533A] font-medium" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>{item.qty_sold}</td>
                      <td className="text-right font-bold text-[#0E4D4D]" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>{item.qty_in_stock}</td>
                      <td className="text-right text-[#9CA3AF]" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>{item.reorder_point}</td>
                      <td className="text-right font-medium text-[#1C1C1E]" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
                        ${(item.stock_value || 0).toLocaleString()}
                      </td>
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
