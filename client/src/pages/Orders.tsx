// Purchase Orders — Midnight Neon Theme
import { useState } from "react";
import { inventory, stats, NEON } from "@/lib/data";
import StatusBadge from "@/components/StatusBadge";
import { Package, Clock, CheckCircle, Truck } from "lucide-react";

const ALL_ORDERS = ["All", "2121", "2120"];
const ALL_STATUSES = ["All", "Awaiting Shipment", "In Production", "Ordered", "Pending", "Delivered"];

export default function Orders() {
  const [orderFilter, setOrderFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [sortBy, setSortBy] = useState<"ref" | "cost" | "ordered">("ref");

  const filtered = inventory
    .filter(r =>
      (orderFilter === "All" || String(r.order) === orderFilter) &&
      (statusFilter === "All" || r.status === statusFilter)
    )
    .sort((a, b) => {
      if (sortBy === "cost") return b.unit_cost - a.unit_cost;
      if (sortBy === "ordered") return b.ordered - a.ordered;
      return String(a.ref).localeCompare(String(b.ref));
    });

  const totalOrdered = filtered.reduce((s, r) => s + r.ordered, 0);
  const totalCost = filtered.reduce((s, r) => s + r.unit_cost * r.ordered, 0);
  const totalRetailPotential = filtered.reduce((s, r) => s + r.retail * r.ordered, 0);

  const statusCounts = inventory.reduce((acc, r) => {
    acc[r.status] = (acc[r.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const kpis = [
    { label: "Total Lines",         value: inventory.length,                          icon: Package,     color: NEON.blue,   bg: "rgba(0,212,255,0.1)" },
    { label: "Awaiting Shipment",   value: statusCounts["Awaiting Shipment"] || 0,    icon: Clock,       color: NEON.yellow, bg: "rgba(255,230,0,0.1)" },
    { label: "In Production",       value: statusCounts["In Production"] || 0,        icon: Truck,       color: NEON.purple, bg: "rgba(191,95,255,0.1)" },
    { label: "Total Units Ordered", value: stats.totalOrdered.toLocaleString(),       icon: CheckCircle, color: NEON.green,  bg: "rgba(57,255,20,0.1)" },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Header */}
      <div className="bg-card border-b border-border px-6 py-5">
        <h1 className="text-2xl font-bold text-foreground" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
          Purchase Orders
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5" style={{ fontFamily: "'Inter', sans-serif" }}>
          Orders 2120 & 2121 · {inventory.length} lines · {stats.totalOrdered.toLocaleString()} units ordered
        </p>
      </div>

      <div className="px-6 py-5 space-y-5">
        {/* KPI strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {kpis.map(({ label, value, icon: Icon, color, bg }) => (
            <div key={label} className="kpi-card">
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-xs font-medium uppercase tracking-wide mb-1"
                    style={{ color: "var(--muted-foreground)", fontFamily: "'Inter', sans-serif" }}>{label}</div>
                  <div className="text-2xl font-bold" style={{ color, fontFamily: "'Space Grotesk', sans-serif" }}>{value}</div>
                </div>
                <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: bg }}>
                  <Icon size={18} style={{ color }} />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex gap-3 flex-wrap items-center">
          <div className="flex rounded-md border border-border overflow-hidden">
            {ALL_ORDERS.map(o => (
              <button key={o} onClick={() => setOrderFilter(o)}
                className="px-3 py-2 text-xs font-medium transition-colors"
                style={{
                  background: orderFilter === o ? NEON.blue : "transparent",
                  color: orderFilter === o ? "#000" : "var(--muted-foreground)",
                  fontFamily: "'IBM Plex Mono', monospace",
                }}>
                {o === "All" ? "All Orders" : `Order ${o}`}
              </button>
            ))}
          </div>
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
            className="px-3 py-2 text-sm rounded-md border border-border bg-background text-foreground focus:outline-none"
            style={{ fontFamily: "'Inter', sans-serif" }}>
            {ALL_STATUSES.map(s => <option key={s}>{s}</option>)}
          </select>
          <div className="flex rounded-md border border-border overflow-hidden ml-auto">
            {(["ref", "cost", "ordered"] as const).map(s => (
              <button key={s} onClick={() => setSortBy(s)}
                className="px-3 py-2 text-xs font-medium capitalize transition-colors"
                style={{
                  background: sortBy === s ? NEON.purple : "transparent",
                  color: sortBy === s ? "#fff" : "var(--muted-foreground)",
                  fontFamily: "'Inter', sans-serif",
                }}>
                Sort: {s}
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
                  <th className="text-right">Unit Cost €</th>
                  <th className="text-right">Retail $</th>
                  <th className="text-right">Total Cost €</th>
                  <th className="text-right">Retail Potential $</th>
                  <th className="text-left">Status</th>
                  <th className="text-left">Ship Date</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r, i) => (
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
                    <td className="text-right font-bold" style={{ color: NEON.green, fontFamily: "'IBM Plex Mono', monospace" }}>
                      {r.ordered}
                    </td>
                    <td className="text-right text-muted-foreground" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
                      €{r.unit_cost.toFixed(2)}
                    </td>
                    <td className="text-right text-muted-foreground" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
                      ${r.retail}
                    </td>
                    <td className="text-right font-medium" style={{ color: NEON.yellow, fontFamily: "'IBM Plex Mono', monospace" }}>
                      €{(r.unit_cost * r.ordered).toLocaleString()}
                    </td>
                    <td className="text-right font-medium" style={{ color: NEON.blue, fontFamily: "'IBM Plex Mono', monospace" }}>
                      ${(r.retail * r.ordered).toLocaleString()}
                    </td>
                    <td><StatusBadge status={r.status} /></td>
                    <td className="text-muted-foreground text-xs" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
                      {r.ship_date || "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr style={{ background: "rgba(0,212,255,0.07)" }}>
                  <td colSpan={4} className="font-bold text-foreground" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                    Subtotal ({filtered.length} lines)
                  </td>
                  <td className="text-right font-bold" style={{ color: NEON.green, fontFamily: "'IBM Plex Mono', monospace" }}>
                    {totalOrdered.toLocaleString()}
                  </td>
                  <td colSpan={2} />
                  <td className="text-right font-bold" style={{ color: NEON.yellow, fontFamily: "'IBM Plex Mono', monospace" }}>
                    €{totalCost.toLocaleString()}
                  </td>
                  <td className="text-right font-bold" style={{ color: NEON.blue, fontFamily: "'IBM Plex Mono', monospace" }}>
                    ${totalRetailPotential.toLocaleString()}
                  </td>
                  <td colSpan={2} />
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

        {/* Order breakdown cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {["2121", "2120"].map(orderNum => {
            const rows = inventory.filter(r => String(r.order) === orderNum);
            const units = rows.reduce((s, r) => s + r.ordered, 0);
            const cost = rows.reduce((s, r) => s + r.unit_cost * r.ordered, 0);
            const retail = rows.reduce((s, r) => s + r.retail * r.ordered, 0);
            const pct = Math.round((units / stats.totalOrdered) * 100);
            const color = orderNum === "2121" ? NEON.blue : NEON.purple;
            return (
              <div key={orderNum} className="bg-card rounded-xl border border-border p-5 animate-fade-up">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <div className="text-xs text-muted-foreground uppercase tracking-wide" style={{ fontFamily: "'Inter', sans-serif" }}>
                      Order
                    </div>
                    <div className="text-xl font-bold" style={{ color, fontFamily: "'Space Grotesk', sans-serif" }}>
                      #{orderNum}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold" style={{ color, fontFamily: "'IBM Plex Mono', monospace" }}>
                      {units.toLocaleString()}
                    </div>
                    <div className="text-xs text-muted-foreground" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
                      units · {pct}% of total
                    </div>
                  </div>
                </div>
                <div className="h-1.5 rounded-full bg-muted overflow-hidden mb-3">
                  <div className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${pct}%`, background: color, boxShadow: `0 0 8px ${color}` }} />
                </div>
                <div className="flex justify-between text-xs" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
                  <span style={{ color: NEON.yellow }}>€{cost.toLocaleString()} COGS</span>
                  <span style={{ color: NEON.green }}>${retail.toLocaleString()} retail potential</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
