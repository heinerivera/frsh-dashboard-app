// Inventory Tracker page — Clean-Room Operations design
import { useState } from "react";
import { AlertTriangle, CheckCircle, XCircle, TrendingDown } from "lucide-react";
import { inventory, stats } from "@/lib/data";
import StatusBadge from "@/components/StatusBadge";

export default function Inventory() {
  const [filter, setFilter] = useState<"all" | "ok" | "reorder" | "out">("all");

  const filtered = inventory.filter(i => {
    if (filter === "ok") return i.status === "✓ OK";
    if (filter === "reorder") return i.status === "⚠ REORDER";
    if (filter === "out") return i.status === "OUT OF STOCK";
    return true;
  });

  const summaryCards = [
    { label: "Total In Stock", value: stats.totalInStock, icon: CheckCircle, color: "#065F46", bg: "#D1FAE5", filter: "ok" as const },
    { label: "Needs Reorder", value: inventory.filter(i => i.status === "⚠ REORDER").length, icon: TrendingDown, color: "#92400E", bg: "#FEF3C7", filter: "reorder" as const },
    { label: "Out of Stock", value: inventory.filter(i => i.status === "OUT OF STOCK").length, icon: XCircle, color: "#991B1B", bg: "#FEE2E2", filter: "out" as const },
    { label: "Stock Value", value: `$${stats.totalStockValue.toLocaleString()}`, icon: AlertTriangle, color: "#0E4D4D", bg: "#E8F4F4", filter: "all" as const },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-[#FAFAF8]">
      {/* Header */}
      <div className="bg-white border-b border-[#E5E3DF] px-6 py-5">
        <h1 className="text-2xl font-bold text-[#1C1C1E]" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
          Inventory Tracker
        </h1>
        <p className="text-sm text-[#9CA3AF] mt-0.5" style={{ fontFamily: "'Inter', sans-serif" }}>
          Real-time stock levels · Reorder alerts · {inventory.length} SKUs
        </p>
      </div>

      <div className="px-6 py-5 space-y-5">
        {/* Summary cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {summaryCards.map(({ label, value, icon: Icon, color, bg, filter: f }) => (
            <button key={label} onClick={() => setFilter(f === filter ? "all" : f)}
              className={`kpi-card text-left transition-all ${filter === f ? "ring-2 ring-[#0E4D4D]" : ""}`}>
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-xs font-medium text-[#6B7280] uppercase tracking-wide mb-1"
                    style={{ fontFamily: "'Inter', sans-serif" }}>{label}</div>
                  <div className="text-2xl font-bold" style={{ fontFamily: "'Space Grotesk', sans-serif", color }}>
                    {typeof value === "number" ? value.toLocaleString() : value}
                  </div>
                </div>
                <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: bg }}>
                  <Icon size={18} style={{ color }} />
                </div>
              </div>
            </button>
          ))}
        </div>

        {/* Progress bars */}
        <div className="bg-white rounded-xl border border-[#E5E3DF] p-5 shadow-sm">
          <h3 className="font-bold text-[#1C1C1E] mb-4" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
            Stock Levels by SKU
          </h3>
          <div className="space-y-3">
            {inventory.map(item => {
              const pct = item.qty_ordered > 0 ? (item.qty_in_stock / item.qty_ordered) * 100 : 0;
              const isLow = item.qty_in_stock <= item.reorder_point;
              const isOut = item.qty_in_stock === 0;
              const barColor = isOut ? "#EF4444" : isLow ? "#F59E0B" : "#0E4D4D";
              return (
                <div key={item.sku}>
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-[#0E4D4D]" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
                        {item.sku}
                      </span>
                      <span className="text-xs text-[#6B7280]" style={{ fontFamily: "'Inter', sans-serif" }}>
                        {item.color}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-[#9CA3AF]" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
                        {item.qty_in_stock} / {item.qty_ordered}
                      </span>
                      <StatusBadge status={item.status || "—"} size="sm" />
                    </div>
                  </div>
                  <div className="h-2 rounded-full bg-[#F4F3F0] overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-700"
                      style={{ width: `${pct}%`, background: barColor }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl border border-[#E5E3DF] shadow-sm overflow-hidden animate-fade-up">
          <div className="px-5 py-3 border-b border-[#F4F3F0] flex items-center justify-between">
            <span className="font-semibold text-[#1C1C1E]" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
              Detailed Inventory
            </span>
            <span className="text-xs text-[#9CA3AF]" style={{ fontFamily: "'Inter', sans-serif" }}>
              {filtered.length} SKUs shown
            </span>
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
                  <th className="text-right">Reserved</th>
                  <th className="text-right">In Stock</th>
                  <th className="text-right">Reorder Pt.</th>
                  <th className="text-right">Reorder Qty</th>
                  <th className="text-right">Stock Value</th>
                  <th className="text-left">Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item, i) => (
                  <tr key={item.sku} className={i % 2 === 0 ? "" : "bg-[#FAFAF8]/60"}>
                    <td>
                      <span className="font-medium text-[#0E4D4D]" style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11 }}>
                        {item.sku}
                      </span>
                    </td>
                    <td className="font-medium text-[#1C1C1E]">{item.product.split(" — ")[0]}</td>
                    <td className="text-[#6B7280]">{item.color}</td>
                    <td className="text-right" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>{item.qty_ordered}</td>
                    <td className="text-right" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>{item.qty_received}</td>
                    <td className="text-right text-[#E8533A] font-medium" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>{item.qty_sold}</td>
                    <td className="text-right text-[#9CA3AF]" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>{item.qty_reserved}</td>
                    <td className="text-right font-bold text-[#0E4D4D]" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
                      {item.qty_in_stock}
                    </td>
                    <td className="text-right text-[#9CA3AF]" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>{item.reorder_point}</td>
                    <td className="text-right text-[#9CA3AF]" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>{item.reorder_qty}</td>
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
      </div>
    </div>
  );
}
