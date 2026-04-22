// Inventory Tracker — Midnight Neon Theme
import { useState, useMemo } from "react";
import { AlertTriangle, CheckCircle, XCircle, TrendingDown, Package } from "lucide-react";
import { useInventory, useProducts, useSizeMatrix } from "@/data/hooks";
import { NEON } from "@/lib/constants";
import { DEFAULT_EUR_USD, formatUSD } from "@/lib/currency";
import { computeStats } from "@shared/stats";
import StatusBadge from "@/components/StatusBadge";
import { DateRangePicker } from "@/components/DateRangePicker";
import { useFilters } from "@/contexts/FilterContext";

export default function Inventory() {
  const { data: inventory } = useInventory();
  const { data: products } = useProducts();
  const { data: sizeMatrix } = useSizeMatrix();
  const { from, to, setRange } = useFilters();
  const [filter, setFilter] = useState<"all" | "received" | "pending" | "sold">("all");
  const [orderFilter, setOrderFilter] = useState<string>("all");

  const distinctOrders = useMemo(() => {
    const set = new Set(inventory.map((r) => String(r.order_number)));
    return Array.from(set).sort();
  }, [inventory]);
  const orderTabs = useMemo(() => ["all", ...distinctOrders], [distinctOrders]);

  const stats = useMemo(
    () => computeStats(products, sizeMatrix, inventory, { eurToUsd: DEFAULT_EUR_USD }),
    [products, sizeMatrix, inventory]
  );

  const productBySku = useMemo(() => {
    // Inventory rows don't carry retail directly; we approximate via ref.
    const byRef = new Map(products.map((p) => [p.ref, p]));
    return byRef;
  }, [products]);

  const filtered = useMemo(
    () =>
      inventory.filter((r) => {
        const soldQty = r.channel_sales.pr_store + r.channel_sales.web + r.channel_sales.madrid;
        const orderMatch = orderFilter === "all" || String(r.order_number) === orderFilter;
        const statusMatch =
          filter === "all" ||
          (filter === "received" && r.received_qty > 0) ||
          (filter === "pending" && r.received_qty === 0) ||
          (filter === "sold" && soldQty > 0);
        return orderMatch && statusMatch;
      }),
    [inventory, filter, orderFilter]
  );

  const summaryCards = [
    { label: "Total Ordered",  value: stats.totalOrdered.toLocaleString(),  icon: Package,      color: NEON.blue,   bg: "rgba(0,212,255,0.1)" },
    { label: "Total Received", value: stats.totalReceived.toLocaleString(), icon: CheckCircle,  color: NEON.green,  bg: "rgba(57,255,20,0.1)" },
    { label: "Total Sold",     value: stats.totalSold.toLocaleString(),     icon: TrendingDown, color: NEON.purple, bg: "rgba(191,95,255,0.1)" },
    { label: "Total In Stock", value: stats.totalInStock.toLocaleString(),  icon: XCircle,      color: NEON.yellow, bg: "rgba(255,230,0,0.1)" },
    { label: "Total Seeded",   value: stats.totalSeeded.toLocaleString(),   icon: AlertTriangle,color: NEON.orange, bg: "rgba(255,107,26,0.1)" },
    { label: "Total Faulty",   value: stats.totalFaulty.toLocaleString(),   icon: XCircle,      color: NEON.pink,   bg: "rgba(255,45,120,0.1)" },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Header */}
      <div className="bg-card border-b border-border px-6 py-5 flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
            Inventory & Fulfillment Tracker
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5" style={{ fontFamily: "'Inter', sans-serif" }}>
            {inventory.length} lines · Stock snapshot
          </p>
        </div>
        <DateRangePicker value={{ from, to }} onChange={setRange} />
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
            {orderTabs.map((o) => (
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
            {(["all", "received", "pending", "sold"] as const).map((f) => (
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
                  const soldQty = r.channel_sales.pr_store + r.channel_sales.web + r.channel_sales.madrid;
                  const inStock = Math.max(0, r.received_qty - soldQty - r.seeded_qty - r.faulty_qty);
                  const fillRate = r.ordered_qty > 0 ? Math.round((r.received_qty / r.ordered_qty) * 100) : 0;
                  return (
                    <tr key={`${r.order_number}-${r.ref}-${r.color}`} className={i % 2 === 0 ? "" : "bg-muted/10"}>
                      <td>
                        <span className="text-xs font-bold" style={{ color: NEON.blue, fontFamily: "'IBM Plex Mono', monospace" }}>
                          #{r.order_number}
                        </span>
                      </td>
                      <td>
                        <span className="font-bold" style={{ color: NEON.purple, fontFamily: "'IBM Plex Mono', monospace" }}>
                          REF {r.ref}
                        </span>
                      </td>
                      <td className="font-medium text-foreground">{r.product_name}</td>
                      <td className="text-muted-foreground">{r.color}</td>
                      <td className="text-right" style={{ color: NEON.blue, fontFamily: "'IBM Plex Mono', monospace" }}>{r.ordered_qty}</td>
                      <td className="text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <div className="w-12 h-1 rounded-full bg-muted overflow-hidden">
                            <div className="h-full rounded-full" style={{ width: `${fillRate}%`, background: NEON.green }} />
                          </div>
                          <span style={{ color: NEON.green, fontFamily: "'IBM Plex Mono', monospace" }}>{r.received_qty}</span>
                        </div>
                      </td>
                      <td className="text-right text-muted-foreground" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>{r.channel_sales.pr_store}</td>
                      <td className="text-right text-muted-foreground" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>{r.channel_sales.web}</td>
                      <td className="text-right text-muted-foreground" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>{r.channel_sales.madrid}</td>
                      <td className="text-right font-bold" style={{ color: NEON.purple, fontFamily: "'IBM Plex Mono', monospace" }}>{soldQty}</td>
                      <td className="text-right" style={{ color: NEON.orange, fontFamily: "'IBM Plex Mono', monospace" }}>{r.seeded_qty}</td>
                      <td className="text-right" style={{ color: NEON.pink, fontFamily: "'IBM Plex Mono', monospace" }}>{r.faulty_qty}</td>
                      <td className="text-right font-bold" style={{ color: NEON.yellow, fontFamily: "'IBM Plex Mono', monospace" }}>{inStock}</td>
                      <td><StatusBadge kind="order" status={r.status} /></td>
                    </tr>
                  );
                })}
                {!filtered.length && (
                  <tr>
                    <td colSpan={14} className="text-center py-10 text-muted-foreground" style={{ fontFamily: "'Inter', sans-serif" }}>
                      No inventory rows match the current filters.
                    </td>
                  </tr>
                )}
              </tbody>
              {filtered.length > 0 && (
                <tfoot>
                  <tr style={{ background: "rgba(0,212,255,0.07)" }}>
                    <td colSpan={4} className="font-bold text-foreground" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                      Subtotal ({filtered.length} lines)
                    </td>
                    <td className="text-right font-bold" style={{ color: NEON.blue, fontFamily: "'IBM Plex Mono', monospace" }}>
                      {filtered.reduce((s, r) => s + r.ordered_qty, 0)}
                    </td>
                    <td className="text-right font-bold" style={{ color: NEON.green, fontFamily: "'IBM Plex Mono', monospace" }}>
                      {filtered.reduce((s, r) => s + r.received_qty, 0)}
                    </td>
                    <td className="text-right font-bold" style={{ color: NEON.blue, fontFamily: "'IBM Plex Mono', monospace" }}>
                      {filtered.reduce((s, r) => s + r.channel_sales.pr_store, 0)}
                    </td>
                    <td className="text-right font-bold" style={{ color: NEON.blue, fontFamily: "'IBM Plex Mono', monospace" }}>
                      {filtered.reduce((s, r) => s + r.channel_sales.web, 0)}
                    </td>
                    <td className="text-right font-bold" style={{ color: NEON.blue, fontFamily: "'IBM Plex Mono', monospace" }}>
                      {filtered.reduce((s, r) => s + r.channel_sales.madrid, 0)}
                    </td>
                    <td className="text-right font-bold" style={{ color: NEON.purple, fontFamily: "'IBM Plex Mono', monospace" }}>
                      {filtered.reduce((s, r) => s + r.channel_sales.pr_store + r.channel_sales.web + r.channel_sales.madrid, 0)}
                    </td>
                    <td className="text-right font-bold" style={{ color: NEON.orange, fontFamily: "'IBM Plex Mono', monospace" }}>
                      {filtered.reduce((s, r) => s + r.seeded_qty, 0)}
                    </td>
                    <td className="text-right font-bold" style={{ color: NEON.pink, fontFamily: "'IBM Plex Mono', monospace" }}>
                      {filtered.reduce((s, r) => s + r.faulty_qty, 0)}
                    </td>
                    <td className="text-right font-bold" style={{ color: NEON.yellow, fontFamily: "'IBM Plex Mono', monospace" }}>
                      {filtered.reduce(
                        (s, r) =>
                          s +
                          Math.max(
                            0,
                            r.received_qty -
                              (r.channel_sales.pr_store + r.channel_sales.web + r.channel_sales.madrid) -
                              r.seeded_qty -
                              r.faulty_qty
                          ),
                        0
                      )}
                    </td>
                    <td />
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        </div>

        {/* Channel breakdown */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { name: "PR Store",     key: "pr_store" as const, color: NEON.blue },
            { name: "Web Store",    key: "web" as const,      color: NEON.green },
            { name: "Madrid Store", key: "madrid" as const,   color: NEON.purple },
          ].map((ch) => {
            const total = inventory.reduce((s, r) => s + r.channel_sales[ch.key], 0);
            const revenueUsd = inventory.reduce((s, r) => {
              const p = productBySku.get(Number(r.ref));
              if (!p) return s;
              return s + r.channel_sales[ch.key] * p.retail_price_usd;
            }, 0);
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
                  {formatUSD(revenueUsd)} revenue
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
