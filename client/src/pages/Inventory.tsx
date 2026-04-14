// Inventory Tracker — Midnight Neon Theme
import { useState } from "react";
import { AlertTriangle, CheckCircle, XCircle, TrendingDown, Package } from "lucide-react";
import { inventory, stats, NEON } from "@/lib/data";
import StatusBadge from "@/components/StatusBadge";

export default function Inventory() {
  const [filter, setFilter] = useState<"all" | "received" | "pending" | "sold">("all");
  const [orderFilter, setOrderFilter] = useState<"all" | "2121" | "2120">("all");

  const filtered = inventory.filter(r => {
    const orderMatch = orderFilter === "all" || String(r.order) === orderFilter;
    const statusMatch =
      filter === "all" ||
      (filter === "received" && r.received > 0) ||
      (filter === "pending" && r.received === 0) ||
      (filter === "sold" && r.total_sold > 0);
    return orderMatch && statusMatch;
  });

  const summaryCards = [
    { label: "Total Ordered",     value: stats.totalOrdered.toLocaleString(),  icon: Package,      color: NEON.blue,   bg: "rgba(0,212,255,0.1)" },
    { label: "Total Received",    value: stats.totalReceived.toLocaleString(), icon: CheckCircle,  color: NEON.green,  bg: "rgba(57,255,20,0.1)" },
    { label: "Total Sold",        value: stats.totalSold.toLocaleString(),     icon: TrendingDown, color: NEON.purple, bg: "rgba(191,95,255,0.1)" },
    { label: "Total In Stock",    value: stats.totalInStock.toLocaleString(),  icon: XCircle,      color: NEON.yellow, bg: "rgba(255,230,0,0.1)" },
    { label: "Total Seeded",      value: stats.totalSeeded.toLocaleString(),   icon: AlertTriangle,color: NEON.orange, bg: "rgba(255,107,26,0.1)" },
    { label: "Total Faulty",      value: stats.totalFaulty.toLocaleString(),   icon: XCircle,      color: NEON.pink,   bg: "rgba(255,45,120,0.1)" },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Header */}
      <div className="bg-card border-b border-border px-6 py-5">
        <h1 className="text-2xl font-bold text-foreground" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
          Inventory & Fulfillment Tracker
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5" style={{ fontFamily: "'Inter', sans-serif" }}>
          Orders 2120 & 2121 · {inventory.length} lines · Real-time stock levels
        </p>
      </div>

      <div className="px-6 py-5 space-y-5">
        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          {summaryCards.map(({ label, value, icon: Icon, color, bg }) => (
            <div key={label} className="kpi-card">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center mb-2" style={{ background: bg }}>
                <Icon size={16} style={{ color }} />
              </div>
              <div className="text-xl font-bold" style={{ color, fontFamily: "'IBM Plex Mono', monospace" }}>{value}</div>
              <div className="text-xs text-muted-foreground mt-0.5" style={{ fontFamily: "'Inter', sans-serif" }}>{label}</div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex gap-3 flex-wrap items-center">
          <div className="flex rounded-md border border-border overflow-hidden">
            {(["all", "2121", "2120"] as const).map(o => (
              <button key={o} onClick={() => setOrderFilter(o)}
                className="px-3 py-2 text-xs font-medium transition-colors"
                style={{
                  background: orderFilter === o ? NEON.blue : "transparent",
                  color: orderFilter === o ? "#000" : "var(--muted-foreground)",
                  fontFamily: "'IBM Plex Mono', monospace",
                }}>
                {o === "all" ? "All Orders" : `Order ${o}`}
              </button>
            ))}
          </div>
          <div className="flex rounded-md border border-border overflow-hidden">
            {(["all", "received", "pending", "sold"] as const).map(f => (
              <button key={f} onClick={() => setFilter(f)}
                className="px-3 py-2 text-xs font-medium capitalize transition-colors"
                style={{
                  background: filter === f ? NEON.purple : "transparent",
                  color: filter === f ? "#fff" : "var(--muted-foreground)",
                  fontFamily: "'Inter', sans-serif",
                }}>
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden animate-fade-up">
          <div className="overflow-x-auto">
            <table className="w-full data-table">
              <thead>
                <tr>
                  <th className="text-left">Order</th>
                  <th className="text-left">REF</th>
                  <th className="text-left">Product</th>
                  <th className="text-left">Color</th>
                  <th className="text-right">Ordered</th>
                  <th className="text-right">Received</th>
                  <th className="text-right">PR Store</th>
                  <th className="text-right">Web</th>
                  <th className="text-right">Madrid</th>
                  <th className="text-right">Total Sold</th>
                  <th className="text-right">Seeded</th>
                  <th className="text-right">Faulty</th>
                  <th className="text-right">In Stock</th>
                  <th className="text-left">Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r, i) => {
                  const fillRate = r.ordered > 0 ? Math.round((r.received / r.ordered) * 100) : 0;
                  return (
                    <tr key={`${r.order}-${r.ref}-${r.color}`} className={i % 2 === 0 ? "" : "bg-muted/10"}>
                      <td>
                        <span className="text-xs font-bold" style={{ color: NEON.blue, fontFamily: "'IBM Plex Mono', monospace" }}>
                          #{r.order}
                        </span>
                      </td>
                      <td>
                        <span className="font-bold" style={{ color: NEON.purple, fontFamily: "'IBM Plex Mono', monospace" }}>
                          REF {r.ref}
                        </span>
                      </td>
                      <td className="font-medium text-foreground">{r.product}</td>
                      <td className="text-muted-foreground">{r.color}</td>
                      <td className="text-right" style={{ color: NEON.blue, fontFamily: "'IBM Plex Mono', monospace" }}>{r.ordered}</td>
                      <td className="text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <div className="w-12 h-1 rounded-full bg-muted overflow-hidden">
                            <div className="h-full rounded-full" style={{ width: `${fillRate}%`, background: NEON.green }} />
                          </div>
                          <span style={{ color: NEON.green, fontFamily: "'IBM Plex Mono', monospace" }}>{r.received}</span>
                        </div>
                      </td>
                      <td className="text-right text-muted-foreground" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>{r.pr_store}</td>
                      <td className="text-right text-muted-foreground" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>{r.web}</td>
                      <td className="text-right text-muted-foreground" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>{r.madrid}</td>
                      <td className="text-right font-bold" style={{ color: NEON.purple, fontFamily: "'IBM Plex Mono', monospace" }}>{r.total_sold}</td>
                      <td className="text-right" style={{ color: NEON.orange, fontFamily: "'IBM Plex Mono', monospace" }}>{r.seeded}</td>
                      <td className="text-right" style={{ color: NEON.pink, fontFamily: "'IBM Plex Mono', monospace" }}>{r.faulty}</td>
                      <td className="text-right font-bold" style={{ color: NEON.yellow, fontFamily: "'IBM Plex Mono', monospace" }}>{r.in_stock}</td>
                      <td><StatusBadge status={r.status} /></td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr style={{ background: "rgba(0,212,255,0.07)" }}>
                  <td colSpan={4} className="font-bold text-foreground" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                    Subtotal ({filtered.length} lines)
                  </td>
                  <td className="text-right font-bold" style={{ color: NEON.blue, fontFamily: "'IBM Plex Mono', monospace" }}>
                    {filtered.reduce((s, r) => s + r.ordered, 0)}
                  </td>
                  <td className="text-right font-bold" style={{ color: NEON.green, fontFamily: "'IBM Plex Mono', monospace" }}>
                    {filtered.reduce((s, r) => s + r.received, 0)}
                  </td>
                  <td className="text-right font-bold" style={{ color: NEON.blue, fontFamily: "'IBM Plex Mono', monospace" }}>
                    {filtered.reduce((s, r) => s + r.pr_store, 0)}
                  </td>
                  <td className="text-right font-bold" style={{ color: NEON.blue, fontFamily: "'IBM Plex Mono', monospace" }}>
                    {filtered.reduce((s, r) => s + r.web, 0)}
                  </td>
                  <td className="text-right font-bold" style={{ color: NEON.blue, fontFamily: "'IBM Plex Mono', monospace" }}>
                    {filtered.reduce((s, r) => s + r.madrid, 0)}
                  </td>
                  <td className="text-right font-bold" style={{ color: NEON.purple, fontFamily: "'IBM Plex Mono', monospace" }}>
                    {filtered.reduce((s, r) => s + r.total_sold, 0)}
                  </td>
                  <td className="text-right font-bold" style={{ color: NEON.orange, fontFamily: "'IBM Plex Mono', monospace" }}>
                    {filtered.reduce((s, r) => s + r.seeded, 0)}
                  </td>
                  <td className="text-right font-bold" style={{ color: NEON.pink, fontFamily: "'IBM Plex Mono', monospace" }}>
                    {filtered.reduce((s, r) => s + r.faulty, 0)}
                  </td>
                  <td className="text-right font-bold" style={{ color: NEON.yellow, fontFamily: "'IBM Plex Mono', monospace" }}>
                    {filtered.reduce((s, r) => s + r.in_stock, 0)}
                  </td>
                  <td />
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

        {/* Channel breakdown */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { name: "PR Store",     key: "pr_store" as const, color: NEON.blue },
            { name: "Web Store",    key: "web" as const,      color: NEON.green },
            { name: "Madrid Store", key: "madrid" as const,   color: NEON.purple },
          ].map(ch => {
            const total = inventory.reduce((s, r) => s + r[ch.key], 0);
            const revenue = inventory.reduce((s, r) => s + r[ch.key] * r.retail, 0);
            const pct = stats.totalSold > 0 ? Math.round((total / Math.max(stats.totalSold, 1)) * 100) : 0;
            return (
              <div key={ch.name} className="bg-card rounded-xl border border-border p-5 animate-fade-up">
                <div className="flex items-center justify-between mb-3">
                  <div className="text-sm font-semibold text-foreground" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>{ch.name}</div>
                  <div className="text-xs text-muted-foreground" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>{pct}% of sales</div>
                </div>
                <div className="text-2xl font-bold mb-1" style={{ color: ch.color, fontFamily: "'IBM Plex Mono', monospace" }}>
                  {total} units
                </div>
                <div className="text-xs text-muted-foreground mb-3" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
                  ${revenue.toLocaleString()} revenue
                </div>
                <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${pct}%`, background: ch.color, boxShadow: `0 0 8px ${ch.color}` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
