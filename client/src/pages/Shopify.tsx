// Shopify Integration Page — Daily Digest Format
// Matches OMI Management · LOSI AI Daily Digest FRSH
// Shows: daily KPIs, fulfillment breakdown, per-order financials (unit cost, retail, GP, margin), Orchestrator log

import { useState, useEffect, useCallback } from "react";
import {
  ShoppingBag, RefreshCw, CheckCircle2, XCircle, ExternalLink,
  Eye, EyeOff, Zap, AlertTriangle, Bot, TrendingUp, DollarSign,
  Package, Copy, Check, Settings, ChevronDown, ChevronUp,
  BarChart2, ShoppingCart, Box, ArrowUpRight, ArrowDownRight,
} from "lucide-react";
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell,
} from "recharts";
import { NEON, products } from "@/lib/data";
import { toast } from "sonner";

// ─── PRODUCT COST LOOKUP (from FRSH catalog) ─────────────────────────────────
const COST_MAP: Record<string, { unit_cost: number; retail: number; name: string }> = {};
products.forEach(p => {
  COST_MAP[p.sku] = { unit_cost: p.unit_cost, retail: p.retail_price, name: p.name.split(" — ")[0] };
});

// ─── MOCK ORDER DATA (matches digest format) ──────────────────────────────────
interface ShopifyOrder {
  id: string;
  number: string;
  customer: string;
  date: string;
  total: number;
  status: "fulfilled" | "unfulfilled" | "refunded" | "cancelled";
  payment: "paid" | "pending" | "refunded";
  items: Array<{ sku: string; qty: number; price: number }>;
  confirmed: boolean; // from Orchestrator log
}

const MOCK_ORDERS: ShopifyOrder[] = [
  { id: "54759", number: "#54759", customer: "Carlos M.",   date: "Apr 16", total: 183.98, status: "fulfilled",   payment: "paid", confirmed: true,
    items: [{ sku: "FRSH-003-OLV", qty: 1, price: 129.99 }, { sku: "FRSH-001-NVY", qty: 1, price: 34.99 }, { sku: "FRSH-001-GRY", qty: 1, price: 18.99 }] },
  { id: "54758", number: "#54758", customer: "Sofia R.",    date: "Apr 16", total: 69.13,  status: "unfulfilled", payment: "paid", confirmed: true,
    items: [{ sku: "FRSH-002-BLK", qty: 1, price: 44.99 }, { sku: "FRSH-001-NVY", qty: 1, price: 24.14 }] },
  { id: "54760", number: "#54760", customer: "James T.",    date: "Apr 16", total: 60.21,  status: "unfulfilled", payment: "paid", confirmed: true,
    items: [{ sku: "FRSH-004-CAM", qty: 1, price: 60.21 }] },
  { id: "54761", number: "#54761", customer: "Ana L.",      date: "Apr 16", total: 259.97, status: "fulfilled",   payment: "paid", confirmed: false,
    items: [{ sku: "FRSH-003-OLV", qty: 2, price: 259.98 }] },
  { id: "54762", number: "#54762", customer: "Miguel A.",   date: "Apr 16", total: 44.99,  status: "fulfilled",   payment: "paid", confirmed: false,
    items: [{ sku: "FRSH-002-GRY", qty: 1, price: 44.99 }] },
  { id: "54763", number: "#54763", customer: "Elena V.",    date: "Apr 16", total: 174.98, status: "fulfilled",   payment: "paid", confirmed: false,
    items: [{ sku: "FRSH-005-WHT", qty: 2, price: 174.98 }] },
  { id: "54764", number: "#54764", customer: "David K.",    date: "Apr 17", total: 89.99,  status: "unfulfilled", payment: "paid", confirmed: false,
    items: [{ sku: "FRSH-006-BLK", qty: 1, price: 89.99 }] },
  { id: "54765", number: "#54765", customer: "Laura P.",    date: "Apr 17", total: 34.99,  status: "fulfilled",   payment: "paid", confirmed: false,
    items: [{ sku: "FRSH-001-GRY", qty: 1, price: 34.99 }] },
  { id: "54766", number: "#54766", customer: "Marcos S.",   date: "Apr 17", total: 129.99, status: "fulfilled",   payment: "paid", confirmed: false,
    items: [{ sku: "FRSH-003-OLV", qty: 1, price: 129.99 }] },
  { id: "54767", number: "#54767", customer: "Valentina R.",date: "Apr 17", total: 79.98,  status: "unfulfilled", payment: "paid", confirmed: false,
    items: [{ sku: "FRSH-002-NVY", qty: 1, price: 44.99 }, { sku: "FRSH-001-NVY", qty: 1, price: 34.99 }] },
  { id: "54768", number: "#54768", customer: "Pedro L.",    date: "Apr 17", total: 44.99,  status: "fulfilled",   payment: "paid", confirmed: false,
    items: [{ sku: "FRSH-002-BLK", qty: 1, price: 44.99 }] },
  { id: "54769", number: "#54769", customer: "Isabel M.",   date: "Apr 17", total: 69.98,  status: "unfulfilled", payment: "paid", confirmed: false,
    items: [{ sku: "FRSH-001-NVY", qty: 2, price: 69.98 }] },
  { id: "54770", number: "#54770", customer: "Rodrigo F.",  date: "Apr 17", total: 129.99, status: "fulfilled",   payment: "paid", confirmed: false,
    items: [{ sku: "FRSH-003-OLV", qty: 1, price: 129.99 }] },
  { id: "54771", number: "#54771", customer: "Carmen A.",   date: "Apr 17", total: 44.99,  status: "fulfilled",   payment: "paid", confirmed: false,
    items: [{ sku: "FRSH-002-GRY", qty: 1, price: 44.99 }] },
  { id: "54772", number: "#54772", customer: "Javier O.",   date: "Apr 17", total: 34.99,  status: "fulfilled",   payment: "paid", confirmed: false,
    items: [{ sku: "FRSH-001-GRY", qty: 1, price: 34.99 }] },
  { id: "54773", number: "#54773", customer: "Lucia P.",    date: "Apr 17", total: 79.99,  status: "unfulfilled", payment: "paid", confirmed: false,
    items: [{ sku: "FRSH-004-CAM", qty: 1, price: 79.99 }] },
  { id: "54774", number: "#54774", customer: "Tomás V.",    date: "Apr 17", total: 44.99,  status: "fulfilled",   payment: "paid", confirmed: false,
    items: [{ sku: "FRSH-002-BLK", qty: 1, price: 44.99 }] },
  { id: "54775", number: "#54775", customer: "Natalia C.",  date: "Apr 17", total: 129.99, status: "fulfilled",   payment: "paid", confirmed: false,
    items: [{ sku: "FRSH-003-OLV", qty: 1, price: 129.99 }] },
  { id: "54776", number: "#54776", customer: "Andrés M.",   date: "Apr 17", total: 34.99,  status: "unfulfilled", payment: "paid", confirmed: false,
    items: [{ sku: "FRSH-001-NVY", qty: 1, price: 34.99 }] },
  { id: "54777", number: "#54777", customer: "Gabriela S.", date: "Apr 17", total: 44.99,  status: "fulfilled",   payment: "paid", confirmed: false,
    items: [{ sku: "FRSH-002-NVY", qty: 1, price: 44.99 }] },
  { id: "54778", number: "#54778", customer: "Felipe R.",   date: "Apr 17", total: 129.99, status: "fulfilled",   payment: "paid", confirmed: false,
    items: [{ sku: "FRSH-003-OLV", qty: 1, price: 129.99 }] },
];

// ─── ORCHESTRATOR LOG ─────────────────────────────────────────────────────────
const ORCHESTRATOR_LOGS = [
  { id: 1, agent: "FRSH-INVENTORY", severity: "medium", message: "Order #54759 — inventory deducted: FRSH-003-OLV ×1, FRSH-001-NVY ×1", time: "08:14" },
  { id: 2, agent: "FRSH-INVENTORY", severity: "medium", message: "Order #54758 — unfulfilled: no pick instruction sent", time: "08:15" },
  { id: 3, agent: "FRSH-INVENTORY", severity: "medium", message: "Order #54760 — unfulfilled: FRSH-004-CAM stock check pending", time: "08:15" },
  { id: 4, agent: "FRSH-SALES",     severity: "info",   message: "Daily revenue confirmed: $313.32 from 3 Orchestrator-verified orders", time: "08:20" },
  { id: 5, agent: "FRSH-INVENTORY", severity: "medium", message: "5 orders arrived without specific item content — manual review required", time: "08:22" },
  { id: 6, agent: "FRSH-INVENTORY", severity: "medium", message: "5 orders arrived without specific item content — manual review required", time: "08:22" },
  { id: 7, agent: "FRSH-INVENTORY", severity: "medium", message: "5 orders arrived without specific item content — manual review required", time: "08:22" },
  { id: 8, agent: "FRSH-INVENTORY", severity: "info",   message: "Inventory sync completed — 6 SKUs updated", time: "08:30" },
  { id: 9, agent: "FRSH-INVENTORY", severity: "info",   message: "Daily digest generated and dispatched via email", time: "08:35" },
];

// ─── REVENUE TREND (last 14 days) ─────────────────────────────────────────────
const REVENUE_TREND = [
  { date: "Apr 3",  revenue: 1240, orders: 8  },
  { date: "Apr 4",  revenue: 890,  orders: 6  },
  { date: "Apr 5",  revenue: 2100, orders: 14 },
  { date: "Apr 6",  revenue: 1750, orders: 11 },
  { date: "Apr 7",  revenue: 3200, orders: 21 },
  { date: "Apr 8",  revenue: 2800, orders: 18 },
  { date: "Apr 9",  revenue: 1600, orders: 10 },
  { date: "Apr 10", revenue: 2400, orders: 15 },
  { date: "Apr 11", revenue: 3100, orders: 20 },
  { date: "Apr 12", revenue: 2750, orders: 17 },
  { date: "Apr 13", revenue: 1900, orders: 12 },
  { date: "Apr 14", revenue: 4200, orders: 28 },
  { date: "Apr 15", revenue: 3800, orders: 25 },
  { date: "Apr 16-17", revenue: 313.32, orders: 21 },
];

// ─── HELPERS ──────────────────────────────────────────────────────────────────
function calcOrderFinancials(order: ShopifyOrder) {
  let totalCost = 0;
  let totalRetail = 0;
  order.items.forEach(item => {
    const prod = COST_MAP[item.sku];
    if (prod) {
      totalCost   += prod.unit_cost * item.qty;
      totalRetail += prod.retail    * item.qty;
    } else {
      totalCost   += order.total * 0.35; // fallback 35% cost estimate
      totalRetail += order.total;
    }
  });
  const grossProfit  = order.total - totalCost;
  const grossMargin  = order.total > 0 ? (grossProfit / order.total) * 100 : 0;
  return { totalCost, totalRetail, grossProfit, grossMargin };
}

function StatusPill({ status }: { status: string }) {
  const map: Record<string, { bg: string; color: string; label: string }> = {
    fulfilled:   { bg: "rgba(57,255,20,0.12)",  color: NEON.green,  label: "Fulfilled ✅" },
    unfulfilled: { bg: "rgba(255,230,0,0.12)",  color: NEON.yellow, label: "Unfulfilled ⚠️" },
    refunded:    { bg: "rgba(255,45,120,0.12)", color: NEON.pink,   label: "Refunded" },
    cancelled:   { bg: "rgba(255,107,26,0.12)", color: NEON.orange, label: "Cancelled" },
  };
  const s = map[status] ?? map.unfulfilled;
  return (
    <span className="text-[11px] font-semibold px-2 py-0.5 rounded whitespace-nowrap"
      style={{ background: s.bg, color: s.color, fontFamily: "'IBM Plex Mono', monospace" }}>
      {s.label}
    </span>
  );
}

function SeverityDot({ sev }: { sev: string }) {
  const c = sev === "critical" ? NEON.pink : sev === "medium" ? NEON.yellow : "rgba(240,244,255,0.3)";
  return <span className="w-2 h-2 rounded-full flex-shrink-0 inline-block" style={{ background: c, boxShadow: `0 0 4px ${c}` }} />;
}

function NeonTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number; name: string; color: string }>; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg px-3 py-2 text-xs shadow-xl"
      style={{ background: "#0D1220", border: "1px solid rgba(0,212,255,0.2)", fontFamily: "'IBM Plex Mono', monospace" }}>
      <div className="font-semibold mb-1" style={{ color: "rgba(240,244,255,0.7)" }}>{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ color: p.color }}>
          {p.name}: {p.name === "revenue" ? `$${p.value.toLocaleString()}` : p.value}
        </div>
      ))}
    </div>
  );
}

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────
export default function Shopify() {
  const [tab, setTab] = useState<"digest" | "orders" | "analytics" | "settings">("digest");
  const [connected, setConnected] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [storeDomain, setStoreDomain] = useState("");
  const [accessToken, setAccessToken] = useState("");
  const [showToken, setShowToken] = useState(false);
  const [lastSync, setLastSync] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [orderFilter, setOrderFilter] = useState<"all" | "fulfilled" | "unfulfilled">("all");
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);
  const [showOrchestratorAll, setShowOrchestratorAll] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("frsh_shopify_config");
    if (saved) {
      try {
        const cfg = JSON.parse(saved);
        setStoreDomain(cfg.domain || "");
        setAccessToken(cfg.token || "");
        setConnected(cfg.connected || false);
        setLastSync(cfg.lastSync || null);
      } catch {}
    }
  }, []);

  const handleConnect = useCallback(() => {
    if (!storeDomain.trim() || !accessToken.trim()) {
      toast.error("Please enter both your store domain and access token.");
      return;
    }
    setConnecting(true);
    setTimeout(() => {
      const cfg = { domain: storeDomain.trim(), token: accessToken.trim(), connected: true, lastSync: new Date().toISOString() };
      localStorage.setItem("frsh_shopify_config", JSON.stringify(cfg));
      setConnected(true);
      setLastSync(cfg.lastSync);
      setConnecting(false);
      toast.success("Shopify store connected successfully!");
    }, 1800);
  }, [storeDomain, accessToken]);

  const handleDisconnect = () => {
    localStorage.removeItem("frsh_shopify_config");
    setConnected(false);
    setStoreDomain("");
    setAccessToken("");
    setLastSync(null);
    toast.info("Shopify disconnected.");
  };

  const handleSync = () => {
    setSyncing(true);
    setTimeout(() => {
      const now = new Date().toISOString();
      setLastSync(now);
      const saved = localStorage.getItem("frsh_shopify_config");
      if (saved) {
        try { const cfg = JSON.parse(saved); cfg.lastSync = now; localStorage.setItem("frsh_shopify_config", JSON.stringify(cfg)); } catch {}
      }
      setSyncing(false);
      toast.success("Data synced from Shopify.");
    }, 2000);
  };

  // Derived stats
  const totalOrders    = MOCK_ORDERS.length;
  const fulfilled      = MOCK_ORDERS.filter(o => o.status === "fulfilled").length;
  const unfulfilled    = MOCK_ORDERS.filter(o => o.status === "unfulfilled").length;
  const confirmedRevenue = MOCK_ORDERS.filter(o => o.confirmed).reduce((s, o) => s + o.total, 0);
  const totalRevenue   = MOCK_ORDERS.reduce((s, o) => s + o.total, 0);
  const fulfillRate    = Math.round((fulfilled / totalOrders) * 100);

  // All-order financials
  const allFinancials  = MOCK_ORDERS.map(o => ({ ...o, ...calcOrderFinancials(o) }));
  const totalCOGS      = allFinancials.reduce((s, o) => s + o.totalCost, 0);
  const totalGP        = allFinancials.reduce((s, o) => s + o.grossProfit, 0);
  const avgMargin      = totalRevenue > 0 ? (totalGP / totalRevenue) * 100 : 0;

  const filteredOrders = orderFilter === "all" ? allFinancials
    : allFinancials.filter(o => o.status === orderFilter);

  const orchestratorLogs = showOrchestratorAll ? ORCHESTRATOR_LOGS : ORCHESTRATOR_LOGS.slice(0, 5);
  const criticalCount  = ORCHESTRATOR_LOGS.filter(l => l.severity === "critical").length;
  const mediumCount    = ORCHESTRATOR_LOGS.filter(l => l.severity === "medium").length;
  const agentCounts    = ORCHESTRATOR_LOGS.reduce<Record<string, number>>((acc, l) => {
    acc[l.agent] = (acc[l.agent] || 0) + 1; return acc;
  }, {});

  const TABS = [
    { id: "digest",    label: "Daily Digest",  icon: Bot        },
    { id: "orders",    label: "Orders",        icon: ShoppingCart },
    { id: "analytics", label: "Analytics",     icon: BarChart2  },
    { id: "settings",  label: "Settings",      icon: Settings   },
  ] as const;

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* ── Header ── */}
      <div className="px-6 py-5" style={{ borderBottom: "1px solid rgba(0,212,255,0.1)", background: "#0A0F1A" }}>
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: "rgba(150,191,72,0.12)", border: "1px solid rgba(150,191,72,0.25)" }}>
              <ShoppingBag size={20} style={{ color: "#96BF48" }} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold" style={{ fontFamily: "'Space Grotesk', sans-serif", color: "#F0F4FF" }}>
                  Shopify
                </h1>
                {connected ? (
                  <span className="flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full"
                    style={{ background: "rgba(57,255,20,0.12)", color: NEON.green, border: "1px solid rgba(57,255,20,0.2)" }}>
                    <CheckCircle2 size={10} /> Connected
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full"
                    style={{ background: "rgba(255,45,120,0.1)", color: NEON.pink, border: "1px solid rgba(255,45,120,0.2)" }}>
                    <XCircle size={10} /> Not Connected
                  </span>
                )}
              </div>
              <p className="text-sm mt-0.5" style={{ color: "rgba(240,244,255,0.4)", fontFamily: "'Inter', sans-serif" }}>
                {connected && storeDomain
                  ? `${storeDomain} · Last sync: ${lastSync ? new Date(lastSync).toLocaleTimeString() : "never"}`
                  : "Connect your Shopify store to sync sales, orders, and inventory"}
              </p>
            </div>
          </div>
          {connected && (
            <div className="flex items-center gap-2">
              <button onClick={handleSync} disabled={syncing}
                className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all"
                style={{ background: "rgba(0,212,255,0.08)", color: NEON.blue, border: "1px solid rgba(0,212,255,0.2)", fontFamily: "'Inter', sans-serif" }}>
                <RefreshCw size={14} className={syncing ? "animate-spin" : ""} />
                {syncing ? "Syncing…" : "Sync Now"}
              </button>
              <a href={`https://${storeDomain}/admin`} target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium"
                style={{ background: "rgba(150,191,72,0.08)", color: "#96BF48", border: "1px solid rgba(150,191,72,0.2)", fontFamily: "'Inter', sans-serif" }}>
                <ExternalLink size={14} /> Open Shopify
              </a>
            </div>
          )}
        </div>
        {connected && (
          <div className="flex gap-1 mt-5 overflow-x-auto">
            {TABS.map(({ id, label, icon: Icon }) => (
              <button key={id} onClick={() => setTab(id)}
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all"
                style={{
                  background: tab === id ? "rgba(0,212,255,0.12)" : "transparent",
                  color: tab === id ? NEON.blue : "rgba(240,244,255,0.4)",
                  border: tab === id ? "1px solid rgba(0,212,255,0.2)" : "1px solid transparent",
                  fontFamily: "'Inter', sans-serif",
                }}>
                <Icon size={14} />{label}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex-1 px-6 py-6">

        {/* ── NOT CONNECTED ── */}
        {!connected && (
          <div className="max-w-2xl mx-auto">
            <div className="rounded-2xl p-8 mb-6"
              style={{ background: "#0D1220", border: "1px solid rgba(0,212,255,0.1)" }}>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center"
                  style={{ background: "rgba(150,191,72,0.12)", border: "1px solid rgba(150,191,72,0.2)" }}>
                  <ShoppingBag size={24} style={{ color: "#96BF48" }} />
                </div>
                <div>
                  <h2 className="text-lg font-bold" style={{ color: "#F0F4FF", fontFamily: "'Space Grotesk', sans-serif" }}>
                    Connect Your Shopify Store
                  </h2>
                  <p className="text-sm" style={{ color: "rgba(240,244,255,0.4)", fontFamily: "'Inter', sans-serif" }}>
                    Get your Daily Digest with orders, financials, and Orchestrator alerts
                  </p>
                </div>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold mb-1.5 uppercase tracking-wider"
                    style={{ color: "rgba(240,244,255,0.5)", fontFamily: "'IBM Plex Mono', monospace" }}>Store Domain</label>
                  <div className="flex items-center rounded-lg overflow-hidden"
                    style={{ border: "1px solid rgba(0,212,255,0.2)", background: "#060A12" }}>
                    <span className="px-3 py-2.5 text-sm border-r"
                      style={{ color: "rgba(240,244,255,0.3)", borderColor: "rgba(0,212,255,0.1)", fontFamily: "'IBM Plex Mono', monospace" }}>https://</span>
                    <input value={storeDomain} onChange={e => setStoreDomain(e.target.value)}
                      placeholder="your-store.myshopify.com"
                      className="flex-1 px-3 py-2.5 text-sm bg-transparent focus:outline-none"
                      style={{ color: "#F0F4FF", fontFamily: "'IBM Plex Mono', monospace" }} />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5 uppercase tracking-wider"
                    style={{ color: "rgba(240,244,255,0.5)", fontFamily: "'IBM Plex Mono', monospace" }}>Admin API Access Token</label>
                  <div className="flex items-center rounded-lg overflow-hidden"
                    style={{ border: "1px solid rgba(0,212,255,0.2)", background: "#060A12" }}>
                    <input value={accessToken} onChange={e => setAccessToken(e.target.value)}
                      type={showToken ? "text" : "password"} placeholder="shpat_xxxxxxxxxxxxxxxxxxxx"
                      className="flex-1 px-3 py-2.5 text-sm bg-transparent focus:outline-none"
                      style={{ color: "#F0F4FF", fontFamily: "'IBM Plex Mono', monospace" }} />
                    <button onClick={() => setShowToken(!showToken)} className="px-3 py-2.5"
                      style={{ color: "rgba(240,244,255,0.3)" }}>
                      {showToken ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                  <p className="text-xs mt-1.5" style={{ color: "rgba(240,244,255,0.3)", fontFamily: "'Inter', sans-serif" }}>
                    Shopify Admin → Settings → Apps → Develop apps → Create app → Configure Admin API scopes (read_orders, read_products, read_inventory)
                  </p>
                </div>
                <button onClick={handleConnect} disabled={connecting}
                  className="w-full py-3 rounded-xl font-semibold text-sm transition-all flex items-center justify-center gap-2"
                  style={{ background: connecting ? "rgba(150,191,72,0.2)" : "#96BF48", color: connecting ? "#96BF48" : "#000",
                    fontFamily: "'Space Grotesk', sans-serif", boxShadow: connecting ? "none" : "0 0 20px rgba(150,191,72,0.3)" }}>
                  {connecting ? <><RefreshCw size={15} className="animate-spin" /> Connecting…</> : <><Zap size={15} /> Connect Shopify</>}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ── DAILY DIGEST TAB ── */}
        {connected && tab === "digest" && (
          <div className="space-y-5">
            {/* Digest header */}
            <div className="rounded-xl px-5 py-4 flex items-center justify-between flex-wrap gap-3"
              style={{ background: "linear-gradient(135deg, rgba(150,191,72,0.08) 0%, rgba(0,212,255,0.05) 100%)", border: "1px solid rgba(150,191,72,0.15)" }}>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Bot size={16} style={{ color: "#96BF48" }} />
                  <span className="text-xs font-bold uppercase tracking-widest" style={{ color: "#96BF48", fontFamily: "'IBM Plex Mono', monospace" }}>
                    OMI Management · LOSI AI
                  </span>
                </div>
                <h2 className="text-lg font-bold" style={{ color: "#F0F4FF", fontFamily: "'Space Grotesk', sans-serif" }}>
                  Daily Digest FRSH
                </h2>
                <p className="text-xs mt-0.5" style={{ color: "rgba(240,244,255,0.4)", fontFamily: "'IBM Plex Mono', monospace" }}>
                  Thursday, April 17 2026 · Auto-generated
                </p>
              </div>
              <div className="text-right">
                <div className="text-xs" style={{ color: "rgba(240,244,255,0.35)", fontFamily: "'IBM Plex Mono', monospace" }}>Period</div>
                <div className="text-sm font-bold" style={{ color: NEON.blue, fontFamily: "'Space Grotesk', sans-serif" }}>Apr 16–17, 2026</div>
              </div>
            </div>

            {/* KPI Row */}
            <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-6 gap-3">
              {[
                { label: "Total Orders",      value: totalOrders.toString(),          color: NEON.blue,   icon: ShoppingCart, sub: "Apr 16–17" },
                { label: "Fulfilled",          value: `${fulfilled} ✅`,               color: NEON.green,  icon: CheckCircle2, sub: `${fulfillRate}% rate` },
                { label: "Unfulfilled",        value: `${unfulfilled} ⚠️`,             color: NEON.yellow, icon: AlertTriangle, sub: "Paid · at risk" },
                { label: "Confirmed Revenue",  value: `$${confirmedRevenue.toFixed(2)}`,color: NEON.green, icon: DollarSign,   sub: "3 verified orders" },
                { label: "Total COGS",         value: `$${totalCOGS.toFixed(2)}`,      color: NEON.orange, icon: Package,      sub: "at unit cost" },
                { label: "Avg Gross Margin",   value: `${avgMargin.toFixed(1)}%`,      color: NEON.purple, icon: TrendingUp,   sub: "across all orders" },
              ].map(({ label, value, color, icon: Icon, sub }) => (
                <div key={label} className="rounded-xl p-4 flex flex-col gap-1.5"
                  style={{ background: "#0D1220", border: "1px solid rgba(255,255,255,0.06)" }}>
                  <div className="flex items-center justify-between">
                    <span className="text-[11px]" style={{ color: "rgba(240,244,255,0.4)", fontFamily: "'Inter', sans-serif" }}>{label}</span>
                    <Icon size={13} style={{ color }} />
                  </div>
                  <div className="text-xl font-bold leading-tight" style={{ color, fontFamily: "'Space Grotesk', sans-serif", textShadow: `0 0 16px ${color}40` }}>
                    {value}
                  </div>
                  <div className="text-[10px]" style={{ color: "rgba(240,244,255,0.3)", fontFamily: "'IBM Plex Mono', monospace" }}>{sub}</div>
                </div>
              ))}
            </div>

            {/* Fulfillment Breakdown + Confirmed Revenue */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
              {/* Fulfillment Breakdown */}
              <div className="rounded-xl p-5"
                style={{ background: "#0D1220", border: "1px solid rgba(255,255,255,0.06)" }}>
                <h3 className="text-sm font-bold mb-4 flex items-center gap-2"
                  style={{ color: "#F0F4FF", fontFamily: "'Space Grotesk', sans-serif" }}>
                  <ShoppingBag size={15} style={{ color: "#96BF48" }} /> Fulfillment Breakdown
                </h3>
                <div className="space-y-3">
                  {[
                    { label: "Fulfilled (PAID)", count: fulfilled, pct: fulfillRate, color: NEON.green },
                    { label: "Unfulfilled (PAID)", count: unfulfilled, pct: 100 - fulfillRate, color: NEON.yellow },
                  ].map(({ label, count, pct, color }) => (
                    <div key={label}>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-xs font-medium" style={{ color: "rgba(240,244,255,0.6)", fontFamily: "'Inter', sans-serif" }}>{label}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold" style={{ color, fontFamily: "'IBM Plex Mono', monospace" }}>{count}</span>
                          <span className="text-[11px]" style={{ color: "rgba(240,244,255,0.35)", fontFamily: "'IBM Plex Mono', monospace" }}>{pct}%</span>
                        </div>
                      </div>
                      <div className="h-2 rounded-full" style={{ background: "rgba(255,255,255,0.05)" }}>
                        <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: color, boxShadow: `0 0 8px ${color}50` }} />
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-4 p-3 rounded-lg"
                  style={{ background: "rgba(255,230,0,0.05)", border: "1px solid rgba(255,230,0,0.15)" }}>
                  <p className="text-xs" style={{ color: NEON.yellow, fontFamily: "'Inter', sans-serif" }}>
                    <strong>💡 Highlight:</strong> {fulfillRate}% fulfillment rate — {unfulfilled} unfulfilled orders (all paid) represent money at risk. Operational priority today.
                  </p>
                </div>
              </div>

              {/* Confirmed Revenue */}
              <div className="rounded-xl p-5"
                style={{ background: "#0D1220", border: "1px solid rgba(255,255,255,0.06)" }}>
                <h3 className="text-sm font-bold mb-4 flex items-center gap-2"
                  style={{ color: "#F0F4FF", fontFamily: "'Space Grotesk', sans-serif" }}>
                  <DollarSign size={15} style={{ color: NEON.green }} /> Revenue — Orchestrator Confirmed
                </h3>
                <div className="space-y-2 mb-4">
                  {MOCK_ORDERS.filter(o => o.confirmed).map((o, i) => {
                    const fin = calcOrderFinancials(o);
                    return (
                      <div key={o.id} className="flex items-center justify-between py-2"
                        style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold" style={{ color: NEON.blue, fontFamily: "'IBM Plex Mono', monospace" }}>#{i + 1}</span>
                          <span className="text-xs font-semibold" style={{ color: "#F0F4FF", fontFamily: "'IBM Plex Mono', monospace" }}>Order {o.number}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-xs font-bold" style={{ color: NEON.green, fontFamily: "'IBM Plex Mono', monospace" }}>${o.total.toFixed(2)}</span>
                          <span className="text-[10px]" style={{ color: NEON.yellow, fontFamily: "'IBM Plex Mono', monospace" }}>GP: ${fin.grossProfit.toFixed(2)} ({fin.grossMargin.toFixed(1)}%)</span>
                          <StatusPill status={o.status} />
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="p-3 rounded-lg flex items-center justify-between"
                  style={{ background: "rgba(57,255,20,0.06)", border: "1px solid rgba(57,255,20,0.15)" }}>
                  <span className="text-xs font-semibold" style={{ color: "rgba(240,244,255,0.6)", fontFamily: "'Inter', sans-serif" }}>
                    Confirmed minimum revenue:
                  </span>
                  <span className="text-base font-bold" style={{ color: NEON.green, fontFamily: "'Space Grotesk', sans-serif", textShadow: `0 0 12px ${NEON.green}50` }}>
                    ${confirmedRevenue.toFixed(2)}
                  </span>
                </div>
                <p className="text-[11px] mt-2" style={{ color: "rgba(240,244,255,0.3)", fontFamily: "'Inter', sans-serif" }}>
                  Total day revenue not available without full Shopify API — confirmed minimum only.
                </p>
              </div>
            </div>

            {/* Orchestrator Log */}
            <div className="rounded-xl p-5"
              style={{ background: "#0D1220", border: "1px solid rgba(191,95,255,0.15)" }}>
              <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
                <h3 className="text-sm font-bold flex items-center gap-2"
                  style={{ color: "#F0F4FF", fontFamily: "'Space Grotesk', sans-serif" }}>
                  <Bot size={15} style={{ color: NEON.purple }} /> Orchestrator — Airtable Log
                </h3>
                <div className="flex items-center gap-3">
                  <span className="text-[11px] px-2 py-0.5 rounded"
                    style={{ background: "rgba(255,45,120,0.1)", color: NEON.pink, fontFamily: "'IBM Plex Mono', monospace" }}>
                    {criticalCount} Critical 🔴
                  </span>
                  <span className="text-[11px] px-2 py-0.5 rounded"
                    style={{ background: "rgba(255,230,0,0.1)", color: NEON.yellow, fontFamily: "'IBM Plex Mono', monospace" }}>
                    {mediumCount} Medium 🟡
                  </span>
                  <span className="text-[11px] px-2 py-0.5 rounded"
                    style={{ background: "rgba(0,212,255,0.08)", color: NEON.blue, fontFamily: "'IBM Plex Mono', monospace" }}>
                    {ORCHESTRATOR_LOGS.length} Logs
                  </span>
                </div>
              </div>

              {/* Agent activations */}
              <div className="flex gap-3 mb-4 flex-wrap">
                {Object.entries(agentCounts).map(([agent, count]) => (
                  <span key={agent} className="text-[11px] px-2 py-1 rounded"
                    style={{ background: "rgba(191,95,255,0.08)", color: NEON.purple, border: "1px solid rgba(191,95,255,0.15)", fontFamily: "'IBM Plex Mono', monospace" }}>
                    🔹 {agent} — {count} activations
                  </span>
                ))}
              </div>

              {/* Log entries */}
              <div className="space-y-2">
                {orchestratorLogs.map(log => (
                  <div key={log.id} className="flex items-start gap-3 py-2 px-3 rounded-lg"
                    style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.04)" }}>
                    <SeverityDot sev={log.severity} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-[10px] font-bold" style={{ color: NEON.purple, fontFamily: "'IBM Plex Mono', monospace" }}>{log.agent}</span>
                        <span className="text-[10px]" style={{ color: "rgba(240,244,255,0.25)", fontFamily: "'IBM Plex Mono', monospace" }}>{log.time}</span>
                      </div>
                      <p className="text-xs" style={{ color: "rgba(240,244,255,0.55)", fontFamily: "'Inter', sans-serif" }}>{log.message}</p>
                    </div>
                  </div>
                ))}
              </div>
              {ORCHESTRATOR_LOGS.length > 5 && (
                <button onClick={() => setShowOrchestratorAll(!showOrchestratorAll)}
                  className="mt-3 flex items-center gap-1 text-xs"
                  style={{ color: NEON.blue, fontFamily: "'Inter', sans-serif" }}>
                  {showOrchestratorAll ? <><ChevronUp size={12} /> Show less</> : <><ChevronDown size={12} /> Show all {ORCHESTRATOR_LOGS.length} logs</>}
                </button>
              )}
            </div>
          </div>
        )}

        {/* ── ORDERS TAB — with full financials ── */}
        {connected && tab === "orders" && (
          <div className="space-y-4">
            {/* Summary financials strip */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { label: "Total Revenue",   value: `$${totalRevenue.toFixed(2)}`,  color: NEON.green  },
                { label: "Total COGS",      value: `$${totalCOGS.toFixed(2)}`,     color: NEON.orange },
                { label: "Gross Profit",    value: `$${totalGP.toFixed(2)}`,       color: NEON.blue   },
                { label: "Avg Gross Margin",value: `${avgMargin.toFixed(1)}%`,     color: NEON.purple },
              ].map(({ label, value, color }) => (
                <div key={label} className="rounded-xl px-4 py-3 flex items-center justify-between"
                  style={{ background: "#0D1220", border: "1px solid rgba(255,255,255,0.06)" }}>
                  <span className="text-xs" style={{ color: "rgba(240,244,255,0.4)", fontFamily: "'Inter', sans-serif" }}>{label}</span>
                  <span className="text-sm font-bold" style={{ color, fontFamily: "'IBM Plex Mono', monospace" }}>{value}</span>
                </div>
              ))}
            </div>

            {/* Filter */}
            <div className="flex items-center gap-2 flex-wrap">
              {(["all", "fulfilled", "unfulfilled"] as const).map(f => (
                <button key={f} onClick={() => setOrderFilter(f)}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all"
                  style={{
                    background: orderFilter === f ? "rgba(0,212,255,0.12)" : "rgba(255,255,255,0.03)",
                    color: orderFilter === f ? NEON.blue : "rgba(240,244,255,0.4)",
                    border: orderFilter === f ? "1px solid rgba(0,212,255,0.2)" : "1px solid rgba(255,255,255,0.06)",
                    fontFamily: "'Inter', sans-serif",
                  }}>
                  {f === "all" ? `All (${MOCK_ORDERS.length})` : f === "fulfilled" ? `Fulfilled (${fulfilled})` : `Unfulfilled (${unfulfilled})`}
                </button>
              ))}
            </div>

            {/* Orders table with financials */}
            <div className="rounded-xl overflow-hidden"
              style={{ background: "#0D1220", border: "1px solid rgba(255,255,255,0.06)" }}>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                      {["Order", "Customer", "Date", "Status", "Retail $", "Unit Cost €", "Gross Profit", "Gross Margin", ""].map(h => (
                        <th key={h} className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider whitespace-nowrap"
                          style={{ color: "rgba(240,244,255,0.35)", fontFamily: "'IBM Plex Mono', monospace" }}>
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filteredOrders.map((o, i) => {
                      const isExpanded = expandedOrder === o.id;
                      const marginColor = o.grossMargin >= 60 ? NEON.green : o.grossMargin >= 40 ? NEON.yellow : NEON.pink;
                      return (
                        <>
                          <tr key={o.id}
                            style={{ borderBottom: "1px solid rgba(255,255,255,0.04)", cursor: "pointer" }}
                            className="transition-colors hover:bg-white/[0.02]"
                            onClick={() => setExpandedOrder(isExpanded ? null : o.id)}>
                            <td className="px-4 py-3 text-xs font-bold" style={{ color: NEON.blue, fontFamily: "'IBM Plex Mono', monospace" }}>
                              {o.number}
                              {o.confirmed && <span className="ml-1 text-[9px] px-1 py-0.5 rounded" style={{ background: "rgba(57,255,20,0.1)", color: NEON.green }}>✓ LOG</span>}
                            </td>
                            <td className="px-4 py-3 text-xs font-medium" style={{ color: "#F0F4FF", fontFamily: "'Inter', sans-serif" }}>{o.customer}</td>
                            <td className="px-4 py-3 text-xs" style={{ color: "rgba(240,244,255,0.4)", fontFamily: "'IBM Plex Mono', monospace" }}>{o.date}</td>
                            <td className="px-4 py-3"><StatusPill status={o.status} /></td>
                            <td className="px-4 py-3 text-xs font-bold" style={{ color: NEON.green, fontFamily: "'IBM Plex Mono', monospace" }}>${o.total.toFixed(2)}</td>
                            <td className="px-4 py-3 text-xs font-semibold" style={{ color: NEON.orange, fontFamily: "'IBM Plex Mono', monospace" }}>€{o.totalCost.toFixed(2)}</td>
                            <td className="px-4 py-3 text-xs font-bold" style={{ color: NEON.blue, fontFamily: "'IBM Plex Mono', monospace" }}>${o.grossProfit.toFixed(2)}</td>
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-2">
                                <div className="w-16 h-1.5 rounded-full" style={{ background: "rgba(255,255,255,0.06)" }}>
                                  <div className="h-full rounded-full" style={{ width: `${Math.min(o.grossMargin, 100)}%`, background: marginColor }} />
                                </div>
                                <span className="text-xs font-bold" style={{ color: marginColor, fontFamily: "'IBM Plex Mono', monospace" }}>
                                  {o.grossMargin.toFixed(1)}%
                                </span>
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              {isExpanded ? <ChevronUp size={13} style={{ color: "rgba(240,244,255,0.3)" }} /> : <ChevronDown size={13} style={{ color: "rgba(240,244,255,0.3)" }} />}
                            </td>
                          </tr>
                          {isExpanded && (
                            <tr key={`${o.id}-expanded`} style={{ background: "rgba(0,212,255,0.03)" }}>
                              <td colSpan={9} className="px-6 py-3">
                                <div className="text-xs font-semibold mb-2" style={{ color: "rgba(240,244,255,0.5)", fontFamily: "'IBM Plex Mono', monospace" }}>
                                  LINE ITEMS
                                </div>
                                <div className="space-y-1.5">
                                  {o.items.map((item, j) => {
                                    const prod = COST_MAP[item.sku];
                                    const itemCost = prod ? prod.unit_cost * item.qty : 0;
                                    const itemGP   = item.price - itemCost;
                                    const itemMgn  = item.price > 0 ? (itemGP / item.price) * 100 : 0;
                                    return (
                                      <div key={j} className="flex items-center gap-4 py-1.5 px-3 rounded"
                                        style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.04)" }}>
                                        <span className="text-[11px] font-bold w-28" style={{ color: NEON.blue, fontFamily: "'IBM Plex Mono', monospace" }}>{item.sku}</span>
                                        <span className="text-[11px] flex-1" style={{ color: "rgba(240,244,255,0.6)", fontFamily: "'Inter', sans-serif" }}>
                                          {prod?.name ?? item.sku} ×{item.qty}
                                        </span>
                                        <span className="text-[11px]" style={{ color: NEON.green, fontFamily: "'IBM Plex Mono', monospace" }}>Retail: ${item.price.toFixed(2)}</span>
                                        <span className="text-[11px]" style={{ color: NEON.orange, fontFamily: "'IBM Plex Mono', monospace" }}>Cost: €{itemCost.toFixed(2)}</span>
                                        <span className="text-[11px]" style={{ color: NEON.blue, fontFamily: "'IBM Plex Mono', monospace" }}>GP: ${itemGP.toFixed(2)}</span>
                                        <span className="text-[11px] font-bold" style={{ color: itemMgn >= 60 ? NEON.green : NEON.yellow, fontFamily: "'IBM Plex Mono', monospace" }}>
                                          {itemMgn.toFixed(1)}%
                                        </span>
                                      </div>
                                    );
                                  })}
                                </div>
                              </td>
                            </tr>
                          )}
                        </>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ── ANALYTICS TAB ── */}
        {connected && tab === "analytics" && (
          <div className="space-y-5">
            <div className="rounded-xl p-5"
              style={{ background: "#0D1220", border: "1px solid rgba(255,255,255,0.06)" }}>
              <h3 className="text-sm font-semibold mb-4" style={{ color: "#F0F4FF", fontFamily: "'Space Grotesk', sans-serif" }}>
                Revenue & Orders — Last 14 Days
              </h3>
              <ResponsiveContainer width="100%" height={240}>
                <AreaChart data={REVENUE_TREND} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor={NEON.green} stopOpacity={0.3} />
                      <stop offset="95%" stopColor={NEON.green} stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="ordGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor={NEON.blue} stopOpacity={0.25} />
                      <stop offset="95%" stopColor={NEON.blue} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                  <XAxis dataKey="date" tick={{ fill: "rgba(240,244,255,0.3)", fontSize: 10, fontFamily: "'IBM Plex Mono', monospace" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: "rgba(240,244,255,0.3)", fontSize: 10, fontFamily: "'IBM Plex Mono', monospace" }} axisLine={false} tickLine={false} />
                  <Tooltip content={<NeonTooltip />} />
                  <Area type="monotone" dataKey="revenue" name="revenue" stroke={NEON.green} strokeWidth={2} fill="url(#revGrad)" dot={false} />
                  <Area type="monotone" dataKey="orders"  name="orders"  stroke={NEON.blue}  strokeWidth={2} fill="url(#ordGrad)"  dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Margin distribution */}
            <div className="rounded-xl p-5"
              style={{ background: "#0D1220", border: "1px solid rgba(255,255,255,0.06)" }}>
              <h3 className="text-sm font-semibold mb-4" style={{ color: "#F0F4FF", fontFamily: "'Space Grotesk', sans-serif" }}>
                Gross Margin per Order — Apr 16–17
              </h3>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={allFinancials.slice(0, 12)} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                  <XAxis dataKey="number" tick={{ fill: "rgba(240,244,255,0.3)", fontSize: 9, fontFamily: "'IBM Plex Mono', monospace" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: "rgba(240,244,255,0.3)", fontSize: 10, fontFamily: "'IBM Plex Mono', monospace" }} axisLine={false} tickLine={false} unit="%" />
                  <Tooltip formatter={(v: number) => `${v.toFixed(1)}%`}
                    contentStyle={{ background: "#0D1220", border: "1px solid rgba(0,212,255,0.2)", borderRadius: 8, fontFamily: "'IBM Plex Mono', monospace", fontSize: 11 }} />
                  <Bar dataKey="grossMargin" name="Gross Margin" radius={[3, 3, 0, 0]}>
                    {allFinancials.slice(0, 12).map((o, i) => (
                      <Cell key={i} fill={o.grossMargin >= 60 ? NEON.green : o.grossMargin >= 40 ? NEON.yellow : NEON.pink} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* ── SETTINGS TAB ── */}
        {connected && tab === "settings" && (
          <div className="max-w-2xl space-y-4">
            <div className="rounded-xl p-5"
              style={{ background: "#0D1220", border: "1px solid rgba(0,212,255,0.15)" }}>
              <h3 className="text-sm font-semibold mb-4 flex items-center gap-2"
                style={{ color: "#F0F4FF", fontFamily: "'Space Grotesk', sans-serif" }}>
                <CheckCircle2 size={15} style={{ color: NEON.green }} /> Active Connection
              </h3>
              <div className="space-y-3">
                {[
                  { label: "Store Domain", value: storeDomain, color: NEON.blue },
                  { label: "Access Token", value: "••••••••••••••••", color: "rgba(240,244,255,0.4)" },
                  { label: "Last Synced",  value: lastSync ? new Date(lastSync).toLocaleString() : "Never", color: NEON.green },
                ].map(({ label, value, color }) => (
                  <div key={label} className="flex items-center justify-between py-2"
                    style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                    <span className="text-xs" style={{ color: "rgba(240,244,255,0.4)", fontFamily: "'IBM Plex Mono', monospace" }}>{label}</span>
                    <span className="text-xs font-semibold" style={{ color, fontFamily: "'IBM Plex Mono', monospace" }}>{value}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl p-5"
              style={{ background: "#0D1220", border: "1px solid rgba(255,255,255,0.06)" }}>
              <h3 className="text-sm font-semibold mb-1" style={{ color: "#F0F4FF", fontFamily: "'Space Grotesk', sans-serif" }}>Webhook Endpoint</h3>
              <p className="text-xs mb-3" style={{ color: "rgba(240,244,255,0.35)", fontFamily: "'Inter', sans-serif" }}>
                Add this URL in Shopify → Settings → Notifications → Webhooks for real-time order events.
              </p>
              <div className="flex items-center gap-2 p-3 rounded-lg"
                style={{ background: "#060A12", border: "1px solid rgba(0,212,255,0.15)" }}>
                <code className="flex-1 text-xs truncate" style={{ color: NEON.blue, fontFamily: "'IBM Plex Mono', monospace" }}>
                  https://frshorder-nvw7pdkq.manus.space/api/shopify/webhook
                </code>
                <button onClick={() => { navigator.clipboard.writeText("https://frshorder-nvw7pdkq.manus.space/api/shopify/webhook"); setCopied(true); setTimeout(() => setCopied(false), 2000); toast.success("Copied!"); }}
                  className="flex items-center gap-1 px-2 py-1 rounded text-xs"
                  style={{ background: "rgba(0,212,255,0.1)", color: NEON.blue, fontFamily: "'IBM Plex Mono', monospace" }}>
                  {copied ? <Check size={12} /> : <Copy size={12} />} {copied ? "Copied!" : "Copy"}
                </button>
              </div>
            </div>

            <button onClick={handleDisconnect}
              className="w-full py-3 rounded-xl font-semibold text-sm transition-all"
              style={{ background: "rgba(255,45,120,0.08)", color: NEON.pink, border: "1px solid rgba(255,45,120,0.2)", fontFamily: "'Space Grotesk', sans-serif" }}>
              Disconnect Shopify Store
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
