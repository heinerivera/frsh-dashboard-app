// Purchase Orders page — Clean-Room Operations design
import { useState } from "react";
import { orders, stats } from "@/lib/data";
import StatusBadge from "@/components/StatusBadge";
import { Package, Clock, CheckCircle, Truck } from "lucide-react";

const SUPPLIERS = ["All", ...Array.from(new Set(orders.map(o => o.supplier)))];
const STATUSES = ["All", "✓ Delivered", "↻ In Transit", "⚙ Production"];

export default function Orders() {
  const [supplier, setSupplier] = useState("All");
  const [status, setStatus] = useState("All");
  const [sortBy, setSortBy] = useState<"date" | "total" | "eta">("date");

  const filtered = orders
    .filter(o => (supplier === "All" || o.supplier === supplier) && (status === "All" || o.status === status))
    .sort((a, b) => {
      if (sortBy === "total") return b.order_total - a.order_total;
      if (sortBy === "eta") return a.eta.localeCompare(b.eta);
      return a.order_date.localeCompare(b.order_date);
    });

  const totalValue = filtered.reduce((s, o) => s + o.order_total, 0);

  const kpis = [
    { label: "Total POs", value: orders.length, icon: Package, color: "#0E4D4D", bg: "#E8F4F4" },
    { label: "Delivered", value: stats.deliveredPOs, icon: CheckCircle, color: "#065F46", bg: "#D1FAE5" },
    { label: "In Transit", value: stats.inTransitPOs, icon: Truck, color: "#1E40AF", bg: "#DBEAFE" },
    { label: "In Production", value: stats.inProductionPOs, icon: Clock, color: "#92400E", bg: "#FEF3C7" },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-[#FAFAF8]">
      {/* Header */}
      <div className="bg-white border-b border-[#E5E3DF] px-6 py-5">
        <h1 className="text-2xl font-bold text-[#1C1C1E]" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
          Purchase Orders
        </h1>
        <p className="text-sm text-[#9CA3AF] mt-0.5" style={{ fontFamily: "'Inter', sans-serif" }}>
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
                  <div className="text-xs font-medium text-[#6B7280] uppercase tracking-wide mb-1"
                    style={{ fontFamily: "'Inter', sans-serif" }}>{label}</div>
                  <div className="text-2xl font-bold" style={{ fontFamily: "'Space Grotesk', sans-serif", color }}>{value}</div>
                </div>
                <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: bg }}>
                  <Icon size={18} style={{ color }} />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex gap-3 flex-wrap items-center">
          <select value={supplier} onChange={e => setSupplier(e.target.value)}
            className="px-3 py-2 text-sm rounded-lg border border-[#E5E3DF] bg-white text-[#1C1C1E] focus:outline-none focus:border-[#0E4D4D]"
            style={{ fontFamily: "'Inter', sans-serif" }}>
            {SUPPLIERS.map(s => <option key={s}>{s}</option>)}
          </select>
          <select value={status} onChange={e => setStatus(e.target.value)}
            className="px-3 py-2 text-sm rounded-lg border border-[#E5E3DF] bg-white text-[#1C1C1E] focus:outline-none focus:border-[#0E4D4D]"
            style={{ fontFamily: "'Inter', sans-serif" }}>
            {STATUSES.map(s => <option key={s}>{s}</option>)}
          </select>
          <div className="flex rounded-lg border border-[#E5E3DF] overflow-hidden ml-auto">
            {(["date", "total", "eta"] as const).map(s => (
              <button key={s} onClick={() => setSortBy(s)}
                className={`px-3 py-2 text-xs font-medium capitalize transition-colors ${sortBy === s ? "bg-[#0E4D4D] text-white" : "text-[#6B7280] hover:bg-[#F4F3F0]"}`}
                style={{ fontFamily: "'Inter', sans-serif" }}>
                Sort: {s}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl border border-[#E5E3DF] shadow-sm overflow-hidden animate-fade-up">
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
                  <tr key={o.po_number} className={i % 2 === 0 ? "" : "bg-[#FAFAF8]/60"}>
                    <td>
                      <span className="font-bold text-[#0E4D4D]" style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11 }}>
                        {o.po_number}
                      </span>
                    </td>
                    <td className="text-[#6B7280]" style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11 }}>{o.order_date}</td>
                    <td className="font-medium text-[#1C1C1E]">{o.supplier}</td>
                    <td>
                      <span className="text-[#0E4D4D]" style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11 }}>{o.sku}</span>
                    </td>
                    <td className="text-[#1C1C1E]">{o.product}</td>
                    <td className="text-right font-bold" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>{o.qty}</td>
                    <td className="text-right text-[#6B7280]" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>${o.unit_cost}</td>
                    <td className="text-right font-bold text-[#0E4D4D]" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
                      ${o.order_total.toLocaleString()}
                    </td>
                    <td className="text-[#6B7280]" style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11 }}>{o.eta}</td>
                    <td className="text-[#9CA3AF]" style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11 }}>
                      {o.received_date || "—"}
                    </td>
                    <td className="text-right text-[#6B7280]" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
                      {o.days_to_ship ?? "—"}
                    </td>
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
              <tfoot>
                <tr className="bg-[#F4F9F9]">
                  <td colSpan={7} className="px-4 py-3 font-bold text-[#1C1C1E]" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                    Subtotal ({filtered.length} POs)
                  </td>
                  <td className="px-4 py-3 text-right font-bold text-[#0E4D4D]" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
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
            return (
              <div key={sup} className="bg-white rounded-xl border border-[#E5E3DF] p-4 shadow-sm">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="font-bold text-[#1C1C1E]" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>{sup}</div>
                    <div className="text-xs text-[#9CA3AF]" style={{ fontFamily: "'Inter', sans-serif" }}>
                      {supOrders.length} POs · {delivered} delivered
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-[#0E4D4D]" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
                      ${supTotal.toLocaleString()}
                    </div>
                    <div className="text-xs text-[#9CA3AF]" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
                      {Math.round((supTotal / stats.totalOrderValue) * 100)}% of total
                    </div>
                  </div>
                </div>
                <div className="h-2 rounded-full bg-[#F4F3F0] overflow-hidden">
                  <div className="h-full rounded-full bg-[#0E4D4D] transition-all duration-700"
                    style={{ width: `${(supTotal / stats.totalOrderValue) * 100}%` }} />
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
