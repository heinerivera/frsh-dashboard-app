// Purchase Orders page — FRSH Tienda Madrid design
// Warm stone light / Cave charcoal dark — CSS variable based
import { useState } from "react";
import { orders, stats } from "@/lib/data";
import StatusBadge from "@/components/StatusBadge";
import { Package, Clock, CheckCircle, Truck } from "lucide-react";
import { useTheme } from "@/contexts/ThemeContext";

const SUPPLIERS = ["All", ...Array.from(new Set(orders.map(o => o.supplier)))];
const STATUSES = ["All", "✓ Delivered", "↻ In Transit", "⚙ Production"];

export default function Orders() {
  const [supplier, setSupplier] = useState("All");
  const [status, setStatus] = useState("All");
  const [sortBy, setSortBy] = useState<"date" | "total" | "eta">("date");
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const filtered = orders
    .filter(o => (supplier === "All" || o.supplier === supplier) && (status === "All" || o.status === status))
    .sort((a, b) => {
      if (sortBy === "total") return b.order_total - a.order_total;
      if (sortBy === "eta") return a.eta.localeCompare(b.eta);
      return a.order_date.localeCompare(b.order_date);
    });

  const totalValue = filtered.reduce((s, o) => s + o.order_total, 0);

  const kpis = [
    { label: "Total POs",      value: orders.length,           icon: Package,      color: isDark ? "#A08B6A" : "#8B7355", bg: isDark ? "#1E1A14" : "#F0EAE0" },
    { label: "Delivered",      value: stats.deliveredPOs,      icon: CheckCircle,  color: isDark ? "#6DBF6D" : "#065F46", bg: isDark ? "#1A3A1A" : "#D1FAE5" },
    { label: "In Transit",     value: stats.inTransitPOs,      icon: Truck,        color: isDark ? "#6D9ABF" : "#1E40AF", bg: isDark ? "#1A2A3A" : "#DBEAFE" },
    { label: "In Production",  value: stats.inProductionPOs,   icon: Clock,        color: isDark ? "#BF9A4D" : "#92400E", bg: isDark ? "#2E2010" : "#FEF3C7" },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Header */}
      <div className="bg-card border-b border-border px-6 py-5">
        <h1 className="text-2xl font-bold text-foreground" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
          Purchase Orders
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5" style={{ fontFamily: "'Inter', sans-serif" }}>
          Order 2121 · {orders.length} POs · ${stats.totalOrderValue.toLocaleString()} total value
        </p>
      </div>

      <div className="px-6 py-5 space-y-5">
        {/* KPI strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {kpis.map(({ label, value, icon: Icon, color, bg }) => (
            <div key={label} className="kpi-card animate-fade-up">
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1"
                    style={{ fontFamily: "'Inter', sans-serif" }}>{label}</div>
                  <div className="text-2xl font-bold" style={{ fontFamily: "'Space Grotesk', sans-serif", color }}>{value}</div>
                </div>
                <div className="w-10 h-10 rounded-sm flex items-center justify-center" style={{ background: bg }}>
                  <Icon size={18} style={{ color }} />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex gap-3 flex-wrap items-center">
          <select value={supplier} onChange={e => setSupplier(e.target.value)}
            className="px-3 py-2 text-sm rounded-sm border border-border bg-background text-foreground focus:outline-none focus:border-[var(--frsh-primary)]"
            style={{ fontFamily: "'Inter', sans-serif" }}>
            {SUPPLIERS.map(s => <option key={s}>{s}</option>)}
          </select>
          <select value={status} onChange={e => setStatus(e.target.value)}
            className="px-3 py-2 text-sm rounded-sm border border-border bg-background text-foreground focus:outline-none focus:border-[var(--frsh-primary)]"
            style={{ fontFamily: "'Inter', sans-serif" }}>
            {STATUSES.map(s => <option key={s}>{s}</option>)}
          </select>
          <div className="flex rounded-sm border border-border overflow-hidden ml-auto">
            {(["date", "total", "eta"] as const).map(s => (
              <button key={s} onClick={() => setSortBy(s)}
                className="px-3 py-2 text-xs font-medium capitalize transition-colors"
                style={{
                  background: sortBy === s ? "var(--frsh-primary)" : "transparent",
                  color: sortBy === s ? "white" : "var(--muted-foreground)",
                  fontFamily: "'Inter', sans-serif",
                }}>
                Sort: {s}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="bg-card rounded-lg border border-border shadow-sm overflow-hidden animate-fade-up">
          <div className="overflow-x-auto">
            <table className="w-full data-table">
              <thead>
                <tr>
                  <th className="text-left">PO #</th>
                  <th className="text-left">Order Date</th>
                  <th className="text-left">Supplier</th>
                  <th className="text-left">SKU</th>
                  <th className="text-left">Product</th>
                  <th className="text-right">Qty</th>
                  <th className="text-right">Unit Cost</th>
                  <th className="text-right">Total</th>
                  <th className="text-left">ETA</th>
                  <th className="text-left">Received</th>
                  <th className="text-right">Days</th>
                  <th className="text-left">Status</th>
                  <th className="text-left">Priority</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((o, i) => (
                  <tr key={o.po_number} className={i % 2 === 0 ? "" : "bg-muted/20"}>
                    <td>
                      <span className="font-bold" style={{ color: "var(--frsh-primary)", fontFamily: "'IBM Plex Mono', monospace", fontSize: 11 }}>
                        {o.po_number}
                      </span>
                    </td>
                    <td className="text-muted-foreground" style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11 }}>{o.order_date}</td>
                    <td className="font-medium text-foreground">{o.supplier}</td>
                    <td>
                      <span style={{ color: "var(--frsh-secondary-deep)", fontFamily: "'IBM Plex Mono', monospace", fontSize: 11 }}>{o.sku}</span>
                    </td>
                    <td className="text-foreground">{o.product}</td>
                    <td className="text-right font-bold text-foreground" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>{o.qty}</td>
                    <td className="text-right text-muted-foreground" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>${o.unit_cost}</td>
                    <td className="text-right font-bold" style={{ color: "var(--frsh-primary)", fontFamily: "'IBM Plex Mono', monospace" }}>
                      ${o.order_total.toLocaleString()}
                    </td>
                    <td className="text-muted-foreground" style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11 }}>{o.eta}</td>
                    <td className="text-muted-foreground" style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11 }}>
                      {o.received_date || "—"}
                    </td>
                    <td className="text-right text-muted-foreground" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
                      {o.days_to_ship ?? "—"}
                    </td>
                    <td><StatusBadge status={o.status} /></td>
                    <td>
                      <span
                        className="text-xs font-medium px-2 py-0.5 rounded-sm"
                        style={{
                          background: o.priority === "High" ? (isDark ? "#2E1A18" : "#FEE2E2") : "var(--muted)",
                          color: o.priority === "High" ? (isDark ? "#E04535" : "#991B1B") : "var(--muted-foreground)",
                          fontFamily: "'Inter', sans-serif",
                        }}>
                        {o.priority}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr style={{ background: isDark ? "rgba(138,150,188,0.12)" : "rgba(138,150,188,0.07)" }}>
                  <td colSpan={7} className="px-4 py-3 font-bold text-foreground" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                    Subtotal ({filtered.length} POs)
                  </td>
                  <td className="px-4 py-3 text-right font-bold" style={{ color: "var(--frsh-primary)", fontFamily: "'IBM Plex Mono', monospace" }}>
                    ${totalValue.toLocaleString()}
                  </td>
                  <td colSpan={5} />
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

        {/* Supplier breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {Array.from(new Set(orders.map(o => o.supplier))).map(sup => {
            const supOrders = orders.filter(o => o.supplier === sup);
            const supTotal = supOrders.reduce((s, o) => s + o.order_total, 0);
            const delivered = supOrders.filter(o => o.status.includes("Delivered")).length;
            const pct = (supTotal / stats.totalOrderValue) * 100;
            return (
              <div key={sup} className="bg-card rounded-lg border border-border p-4 shadow-sm">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="font-bold text-foreground" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>{sup}</div>
                    <div className="text-xs text-muted-foreground" style={{ fontFamily: "'Inter', sans-serif" }}>
                      {supOrders.length} POs · {delivered} delivered
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold" style={{ color: "var(--frsh-primary)", fontFamily: "'IBM Plex Mono', monospace" }}>
                      ${supTotal.toLocaleString()}
                    </div>
                    <div className="text-xs text-muted-foreground" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
                      {Math.round(pct)}% of total
                    </div>
                  </div>
                </div>
                <div className="h-2 rounded-full bg-muted overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${pct}%`, background: "var(--frsh-primary)" }} />
                </div>
                <div className="flex gap-2 mt-3 flex-wrap">
                  {supOrders.map(o => (
                    <StatusBadge key={o.po_number} status={o.status} size="sm" />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
