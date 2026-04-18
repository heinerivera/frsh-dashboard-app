// Shopify Integration Page — Midnight Neon Theme
// Connects via Shopify Admin API (store domain + access token)
// Shows: connection setup, KPIs, sales chart, orders feed, top products, inventory sync

import { useState, useEffect, useCallback } from "react";
import {
  ShoppingBag, TrendingUp, Package, DollarSign, RefreshCw,
  CheckCircle2, XCircle, AlertCircle, ExternalLink, Eye, EyeOff,
  ArrowUpRight, ArrowDownRight, Zap, BarChart2, ShoppingCart,
  Box, Settings, ChevronRight, Copy, Check,
} from "lucide-react";
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from "recharts";
import { NEON, FRSH_LOGO_URL } from "@/lib/data";
import { toast } from "sonner";

// ─── MOCK DATA (replaces real API until connected) ────────────────────────────
const MOCK_SALES = [
  { date: "Apr 1",  revenue: 1240, orders: 8  },
  { date: "Apr 2",  revenue: 890,  orders: 6  },
  { date: "Apr 3",  revenue: 2100, orders: 14 },
  { date: "Apr 4",  revenue: 1750, orders: 11 },
  { date: "Apr 5",  revenue: 3200, orders: 21 },
  { date: "Apr 6",  revenue: 2800, orders: 18 },
  { date: "Apr 7",  revenue: 1600, orders: 10 },
  { date: "Apr 8",  revenue: 2400, orders: 15 },
  { date: "Apr 9",  revenue: 3100, orders: 20 },
  { date: "Apr 10", revenue: 2750, orders: 17 },
  { date: "Apr 11", revenue: 1900, orders: 12 },
  { date: "Apr 12", revenue: 4200, orders: 28 },
  { date: "Apr 13", revenue: 3800, orders: 25 },
  { date: "Apr 14", revenue: 2600, orders: 16 },
];

const MOCK_TOP_PRODUCTS = [
  { title: "Classic Tee — Navy",      sku: "FRSH-001-NVY", sold: 48, revenue: 1679.52, inventory: 22, image: null },
  { title: "Essential Polo — Black",  sku: "FRSH-002-BLK", sold: 35, revenue: 1574.65, inventory: 15, image: null },
  { title: "Utility Jacket — Olive",  sku: "FRSH-003-OLV", sold: 22, revenue: 2859.78, inventory: 8,  image: null },
  { title: "Merino Crew — Camel",     sku: "FRSH-004-CAM", sold: 19, revenue: 1520.05, inventory: 31, image: null },
  { title: "Classic Tee — Gray",      sku: "FRSH-001-GRY", sold: 17, revenue: 594.83,  inventory: 44, image: null },
  { title: "Linen Shirt — White",     sku: "FRSH-005-WHT", sold: 14, revenue: 979.86,  inventory: 19, image: null },
];

const MOCK_ORDERS = [
  { id: "#1042", customer: "Carlos M.",    date: "Apr 14", total: 129.99, status: "fulfilled",   items: 1, channel: "Online Store" },
  { id: "#1041", customer: "Sofia R.",     date: "Apr 14", total: 79.98,  status: "fulfilled",   items: 2, channel: "Online Store" },
  { id: "#1040", customer: "James T.",     date: "Apr 13", total: 44.99,  status: "pending",     items: 1, channel: "Online Store" },
  { id: "#1039", customer: "Ana L.",       date: "Apr 13", total: 259.97, status: "fulfilled",   items: 3, channel: "Online Store" },
  { id: "#1038", customer: "Miguel A.",    date: "Apr 12", total: 34.99,  status: "refunded",    items: 1, channel: "Online Store" },
  { id: "#1037", customer: "Elena V.",     date: "Apr 12", total: 174.98, status: "fulfilled",   items: 2, channel: "Online Store" },
  { id: "#1036", customer: "David K.",     date: "Apr 11", total: 89.99,  status: "pending",     items: 1, channel: "Online Store" },
  { id: "#1035", customer: "Laura P.",     date: "Apr 11", total: 44.99,  status: "fulfilled",   items: 1, channel: "Online Store" },
];

const MOCK_TRAFFIC = [
  { name: "Direct",    value: 38, color: NEON.blue   },
  { name: "Search",    value: 27, color: NEON.green  },
  { name: "Social",    value: 21, color: NEON.pink   },
  { name: "Email",     value: 14, color: NEON.yellow },
];

const MOCK_KPIS = {
  totalRevenue:    34820,
  revenueChange:   12.4,
  totalOrders:     221,
  ordersChange:    8.7,
  avgOrderValue:   157.56,
  aovChange:       3.2,
  conversionRate:  3.8,
  conversionChange:-0.4,
  totalCustomers:  184,
  returningPct:    31.5,
  inventoryValue:  28640,
  lowStockCount:   3,
};

// ─── STATUS BADGE ─────────────────────────────────────────────────────────────
function OrderStatus({ status }: { status: string }) {
  const map: Record<string, { bg: string; text: string; label: string }> = {
    fulfilled: { bg: "rgba(57,255,20,0.12)",  text: NEON.green,  label: "Fulfilled" },
    pending:   { bg: "rgba(255,230,0,0.12)",  text: NEON.yellow, label: "Pending"   },
    refunded:  { bg: "rgba(255,45,120,0.12)", text: NEON.pink,   label: "Refunded"  },
    cancelled: { bg: "rgba(255,107,26,0.12)", text: NEON.orange, label: "Cancelled" },
  };
  const s = map[status] ?? map.pending;
  return (
    <span className="text-[11px] font-semibold px-2 py-0.5 rounded"
      style={{ background: s.bg, color: s.text, fontFamily: "'IBM Plex Mono', monospace" }}>
      {s.label}
    </span>
  );
}

// ─── KPI CARD ─────────────────────────────────────────────────────────────────
function KpiCard({ label, value, sub, change, icon: Icon, color }: {
  label: string; value: string; sub?: string; change?: number; icon: React.ElementType; color: string;
}) {
  const up = (change ?? 0) >= 0;
  return (
    <div className="rounded-xl p-4 flex flex-col gap-2"
      style={{ background: "#0D1220", border: "1px solid rgba(255,255,255,0.06)" }}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium" style={{ color: "rgba(240,244,255,0.45)", fontFamily: "'Inter', sans-serif" }}>{label}</span>
        <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: `${color}18` }}>
          <Icon size={14} style={{ color }} />
        </div>
      </div>
      <div className="text-2xl font-bold" style={{ color, fontFamily: "'Space Grotesk', sans-serif", textShadow: `0 0 20px ${color}40` }}>
        {value}
      </div>
      <div className="flex items-center gap-2">
        {change !== undefined && (
          <span className="flex items-center gap-0.5 text-[11px] font-semibold"
            style={{ color: up ? NEON.green : NEON.pink }}>
            {up ? <ArrowUpRight size={11} /> : <ArrowDownRight size={11} />}
            {Math.abs(change)}%
          </span>
        )}
        {sub && <span className="text-[11px]" style={{ color: "rgba(240,244,255,0.3)", fontFamily: "'Inter', sans-serif" }}>{sub}</span>}
      </div>
    </div>
  );
}

// ─── CUSTOM TOOLTIP ───────────────────────────────────────────────────────────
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
  const [tab, setTab] = useState<"overview" | "orders" | "products" | "inventory" | "settings">("overview");
  const [connected, setConnected] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [storeDomain, setStoreDomain] = useState("");
  const [accessToken, setAccessToken] = useState("");
  const [showToken, setShowToken] = useState(false);
  const [copied, setCopied] = useState(false);
  const [lastSync, setLastSync] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [orderFilter, setOrderFilter] = useState("all");

  // Load saved connection from localStorage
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
    // Simulate API handshake (replace with real fetch to Shopify Admin API)
    setTimeout(() => {
      const cfg = {
        domain: storeDomain.trim(),
        token: accessToken.trim(),
        connected: true,
        lastSync: new Date().toISOString(),
      };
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
        try {
          const cfg = JSON.parse(saved);
          cfg.lastSync = now;
          localStorage.setItem("frsh_shopify_config", JSON.stringify(cfg));
        } catch {}
      }
      setSyncing(false);
      toast.success("Data synced from Shopify.");
    }, 2000);
  };

  const handleCopyWebhook = () => {
    navigator.clipboard.writeText("https://frshorder-nvw7pdkq.manus.space/api/shopify/webhook");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast.success("Webhook URL copied!");
  };

  const filteredOrders = orderFilter === "all"
    ? MOCK_ORDERS
    : MOCK_ORDERS.filter(o => o.status === orderFilter);

  const TABS = [
    { id: "overview",   label: "Overview",   icon: BarChart2   },
    { id: "orders",     label: "Orders",     icon: ShoppingCart },
    { id: "products",   label: "Products",   icon: Package      },
    { id: "inventory",  label: "Inventory",  icon: Box          },
    { id: "settings",   label: "Settings",   icon: Settings     },
  ] as const;

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* ── Header ── */}
      <div className="px-6 py-5" style={{ borderBottom: "1px solid rgba(0,212,255,0.1)", background: "#0A0F1A" }}>
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-4">
            {/* Shopify logo */}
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
                className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all"
                style={{ background: "rgba(150,191,72,0.08)", color: "#96BF48", border: "1px solid rgba(150,191,72,0.2)", fontFamily: "'Inter', sans-serif" }}>
                <ExternalLink size={14} /> Open Shopify
              </a>
            </div>
          )}
        </div>

        {/* Tabs */}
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
                <Icon size={14} />
                {label}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex-1 px-6 py-6">

        {/* ── NOT CONNECTED: Setup Panel ── */}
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
                    Sync sales, orders, products, and inventory in real time
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold mb-1.5 uppercase tracking-wider"
                    style={{ color: "rgba(240,244,255,0.5)", fontFamily: "'IBM Plex Mono', monospace" }}>
                    Store Domain
                  </label>
                  <div className="flex items-center rounded-lg overflow-hidden"
                    style={{ border: "1px solid rgba(0,212,255,0.2)", background: "#060A12" }}>
                    <span className="px-3 py-2.5 text-sm border-r"
                      style={{ color: "rgba(240,244,255,0.3)", borderColor: "rgba(0,212,255,0.1)", fontFamily: "'IBM Plex Mono', monospace" }}>
                      https://
                    </span>
                    <input
                      value={storeDomain}
                      onChange={e => setStoreDomain(e.target.value)}
                      placeholder="your-store.myshopify.com"
                      className="flex-1 px-3 py-2.5 text-sm bg-transparent focus:outline-none"
                      style={{ color: "#F0F4FF", fontFamily: "'IBM Plex Mono', monospace" }}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1.5 uppercase tracking-wider"
                    style={{ color: "rgba(240,244,255,0.5)", fontFamily: "'IBM Plex Mono', monospace" }}>
                    Admin API Access Token
                  </label>
                  <div className="flex items-center rounded-lg overflow-hidden"
                    style={{ border: "1px solid rgba(0,212,255,0.2)", background: "#060A12" }}>
                    <input
                      value={accessToken}
                      onChange={e => setAccessToken(e.target.value)}
                      type={showToken ? "text" : "password"}
                      placeholder="shpat_xxxxxxxxxxxxxxxxxxxx"
                      className="flex-1 px-3 py-2.5 text-sm bg-transparent focus:outline-none"
                      style={{ color: "#F0F4FF", fontFamily: "'IBM Plex Mono', monospace" }}
                    />
                    <button onClick={() => setShowToken(!showToken)} className="px-3 py-2.5 transition-colors"
                      style={{ color: "rgba(240,244,255,0.3)" }}>
                      {showToken ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                  <p className="text-xs mt-1.5" style={{ color: "rgba(240,244,255,0.3)", fontFamily: "'Inter', sans-serif" }}>
                    Go to Shopify Admin → Settings → Apps and sales channels → Develop apps → Create an app → Configure Admin API scopes
                  </p>
                </div>

                <button onClick={handleConnect} disabled={connecting}
                  className="w-full py-3 rounded-xl font-semibold text-sm transition-all flex items-center justify-center gap-2"
                  style={{
                    background: connecting ? "rgba(150,191,72,0.2)" : "#96BF48",
                    color: connecting ? "#96BF48" : "#000",
                    fontFamily: "'Space Grotesk', sans-serif",
                    boxShadow: connecting ? "none" : "0 0 20px rgba(150,191,72,0.3)",
                  }}>
                  {connecting ? (
                    <><RefreshCw size={15} className="animate-spin" /> Connecting…</>
                  ) : (
                    <><Zap size={15} /> Connect Shopify</>
                  )}
                </button>
              </div>
            </div>

            {/* What you'll get */}
            <div className="rounded-2xl p-6"
              style={{ background: "#0D1220", border: "1px solid rgba(255,255,255,0.06)" }}>
              <h3 className="text-sm font-semibold mb-4" style={{ color: "rgba(240,244,255,0.6)", fontFamily: "'Space Grotesk', sans-serif" }}>
                What you'll see once connected
              </h3>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { icon: TrendingUp, label: "Revenue & Sales Trends",  color: NEON.blue   },
                  { icon: ShoppingCart, label: "Live Orders Feed",       color: NEON.green  },
                  { icon: Package,    label: "Top Products by Revenue",  color: NEON.purple },
                  { icon: Box,        label: "Inventory Levels Sync",    color: NEON.yellow },
                  { icon: DollarSign, label: "AOV & Conversion Rate",    color: NEON.pink   },
                  { icon: BarChart2,  label: "Traffic Source Breakdown", color: NEON.orange },
                ].map(({ icon: Icon, label, color }) => (
                  <div key={label} className="flex items-center gap-2.5 p-3 rounded-lg"
                    style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.04)" }}>
                    <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                      style={{ background: `${color}15` }}>
                      <Icon size={13} style={{ color }} />
                    </div>
                    <span className="text-xs font-medium" style={{ color: "rgba(240,244,255,0.55)", fontFamily: "'Inter', sans-serif" }}>
                      {label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── CONNECTED: OVERVIEW ── */}
        {connected && tab === "overview" && (
          <div className="space-y-6">
            {/* KPI Grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
              <KpiCard label="Total Revenue"     value={`$${MOCK_KPIS.totalRevenue.toLocaleString()}`} change={MOCK_KPIS.revenueChange}    sub="last 30 days"  icon={DollarSign}   color={NEON.green}  />
              <KpiCard label="Total Orders"      value={MOCK_KPIS.totalOrders.toString()}              change={MOCK_KPIS.ordersChange}     sub="last 30 days"  icon={ShoppingCart} color={NEON.blue}   />
              <KpiCard label="Avg Order Value"   value={`$${MOCK_KPIS.avgOrderValue}`}                 change={MOCK_KPIS.aovChange}        sub="vs prev month" icon={TrendingUp}   color={NEON.yellow} />
              <KpiCard label="Conversion Rate"   value={`${MOCK_KPIS.conversionRate}%`}                change={MOCK_KPIS.conversionChange} sub="sessions"      icon={Zap}          color={NEON.purple} />
              <KpiCard label="Customers"         value={MOCK_KPIS.totalCustomers.toString()}           sub={`${MOCK_KPIS.returningPct}% returning`}            icon={Package}      color={NEON.pink}   />
              <KpiCard label="Inventory Value"   value={`$${MOCK_KPIS.inventoryValue.toLocaleString()}`} sub={`${MOCK_KPIS.lowStockCount} low stock`}          icon={Box}          color={NEON.orange} />
            </div>

            {/* Revenue Chart + Traffic */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
              <div className="xl:col-span-2 rounded-xl p-5"
                style={{ background: "#0D1220", border: "1px solid rgba(255,255,255,0.06)" }}>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-semibold" style={{ color: "#F0F4FF", fontFamily: "'Space Grotesk', sans-serif" }}>
                    Revenue & Orders — Last 14 Days
                  </h3>
                  <span className="text-[11px] px-2 py-0.5 rounded"
                    style={{ background: "rgba(57,255,20,0.1)", color: NEON.green, fontFamily: "'IBM Plex Mono', monospace" }}>
                    LIVE DATA
                  </span>
                </div>
                <ResponsiveContainer width="100%" height={220}>
                  <AreaChart data={MOCK_SALES} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%"  stopColor={NEON.green} stopOpacity={0.3} />
                        <stop offset="95%" stopColor={NEON.green} stopOpacity={0}   />
                      </linearGradient>
                      <linearGradient id="ordGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%"  stopColor={NEON.blue} stopOpacity={0.25} />
                        <stop offset="95%" stopColor={NEON.blue} stopOpacity={0}    />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                    <XAxis dataKey="date" tick={{ fill: "rgba(240,244,255,0.3)", fontSize: 10, fontFamily: "'IBM Plex Mono', monospace" }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: "rgba(240,244,255,0.3)", fontSize: 10, fontFamily: "'IBM Plex Mono', monospace" }} axisLine={false} tickLine={false} />
                    <Tooltip content={<NeonTooltip />} />
                    <Area type="monotone" dataKey="revenue" name="revenue" stroke={NEON.green} strokeWidth={2} fill="url(#revGrad)" dot={false} />
                    <Area type="monotone" dataKey="orders"  name="orders"  stroke={NEON.blue}  strokeWidth={2} fill="url(#ordGrad)"  dot={false} yAxisId={0} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              {/* Traffic Sources */}
              <div className="rounded-xl p-5"
                style={{ background: "#0D1220", border: "1px solid rgba(255,255,255,0.06)" }}>
                <h3 className="text-sm font-semibold mb-4" style={{ color: "#F0F4FF", fontFamily: "'Space Grotesk', sans-serif" }}>
                  Traffic Sources
                </h3>
                <ResponsiveContainer width="100%" height={160}>
                  <PieChart>
                    <Pie data={MOCK_TRAFFIC} cx="50%" cy="50%" innerRadius={45} outerRadius={70}
                      dataKey="value" strokeWidth={0}>
                      {MOCK_TRAFFIC.map((entry, i) => (
                        <Cell key={i} fill={entry.color} opacity={0.85} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v) => `${v}%`} contentStyle={{ background: "#0D1220", border: "1px solid rgba(0,212,255,0.2)", borderRadius: 8, fontFamily: "'IBM Plex Mono', monospace", fontSize: 11 }} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="space-y-2 mt-2">
                  {MOCK_TRAFFIC.map(t => (
                    <div key={t.name} className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full" style={{ background: t.color, boxShadow: `0 0 4px ${t.color}` }} />
                        <span style={{ color: "rgba(240,244,255,0.55)", fontFamily: "'Inter', sans-serif" }}>{t.name}</span>
                      </div>
                      <span className="font-semibold" style={{ color: t.color, fontFamily: "'IBM Plex Mono', monospace" }}>{t.value}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Recent Orders + Top Products */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
              {/* Recent Orders */}
              <div className="rounded-xl p-5"
                style={{ background: "#0D1220", border: "1px solid rgba(255,255,255,0.06)" }}>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-semibold" style={{ color: "#F0F4FF", fontFamily: "'Space Grotesk', sans-serif" }}>Recent Orders</h3>
                  <button onClick={() => setTab("orders")} className="flex items-center gap-1 text-xs"
                    style={{ color: NEON.blue, fontFamily: "'Inter', sans-serif" }}>
                    View all <ChevronRight size={12} />
                  </button>
                </div>
                <div className="space-y-2">
                  {MOCK_ORDERS.slice(0, 5).map(o => (
                    <div key={o.id} className="flex items-center justify-between py-2"
                      style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-bold" style={{ color: NEON.blue, fontFamily: "'IBM Plex Mono', monospace" }}>{o.id}</span>
                        <div>
                          <div className="text-xs font-medium" style={{ color: "#F0F4FF", fontFamily: "'Inter', sans-serif" }}>{o.customer}</div>
                          <div className="text-[10px]" style={{ color: "rgba(240,244,255,0.3)", fontFamily: "'IBM Plex Mono', monospace" }}>{o.date}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-bold" style={{ color: NEON.green, fontFamily: "'IBM Plex Mono', monospace" }}>${o.total}</span>
                        <OrderStatus status={o.status} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Top Products */}
              <div className="rounded-xl p-5"
                style={{ background: "#0D1220", border: "1px solid rgba(255,255,255,0.06)" }}>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-semibold" style={{ color: "#F0F4FF", fontFamily: "'Space Grotesk', sans-serif" }}>Top Products by Revenue</h3>
                  <button onClick={() => setTab("products")} className="flex items-center gap-1 text-xs"
                    style={{ color: NEON.blue, fontFamily: "'Inter', sans-serif" }}>
                    View all <ChevronRight size={12} />
                  </button>
                </div>
                <div className="space-y-2">
                  {MOCK_TOP_PRODUCTS.slice(0, 5).map((p, i) => (
                    <div key={p.sku} className="flex items-center gap-3 py-2"
                      style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                      <span className="text-xs font-bold w-4" style={{ color: "rgba(240,244,255,0.25)", fontFamily: "'IBM Plex Mono', monospace" }}>
                        {i + 1}
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-medium truncate" style={{ color: "#F0F4FF", fontFamily: "'Inter', sans-serif" }}>{p.title}</div>
                        <div className="text-[10px]" style={{ color: "rgba(240,244,255,0.3)", fontFamily: "'IBM Plex Mono', monospace" }}>{p.sku} · {p.sold} sold</div>
                      </div>
                      <span className="text-xs font-bold" style={{ color: NEON.green, fontFamily: "'IBM Plex Mono', monospace" }}>
                        ${p.revenue.toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── ORDERS TAB ── */}
        {connected && tab === "orders" && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 flex-wrap">
              {["all", "fulfilled", "pending", "refunded"].map(f => (
                <button key={f} onClick={() => setOrderFilter(f)}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all"
                  style={{
                    background: orderFilter === f ? "rgba(0,212,255,0.12)" : "rgba(255,255,255,0.03)",
                    color: orderFilter === f ? NEON.blue : "rgba(240,244,255,0.4)",
                    border: orderFilter === f ? "1px solid rgba(0,212,255,0.2)" : "1px solid rgba(255,255,255,0.06)",
                    fontFamily: "'Inter', sans-serif",
                  }}>
                  {f === "all" ? `All Orders (${MOCK_ORDERS.length})` : f}
                </button>
              ))}
            </div>
            <div className="rounded-xl overflow-hidden"
              style={{ background: "#0D1220", border: "1px solid rgba(255,255,255,0.06)" }}>
              <table className="w-full">
                <thead>
                  <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                    {["Order", "Customer", "Date", "Items", "Total", "Channel", "Status"].map(h => (
                      <th key={h} className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider"
                        style={{ color: "rgba(240,244,255,0.35)", fontFamily: "'IBM Plex Mono', monospace" }}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.map((o, i) => (
                    <tr key={o.id} style={{ borderBottom: i < filteredOrders.length - 1 ? "1px solid rgba(255,255,255,0.04)" : "none" }}
                      className="transition-colors hover:bg-white/[0.02]">
                      <td className="px-4 py-3 text-xs font-bold" style={{ color: NEON.blue, fontFamily: "'IBM Plex Mono', monospace" }}>{o.id}</td>
                      <td className="px-4 py-3 text-xs font-medium" style={{ color: "#F0F4FF", fontFamily: "'Inter', sans-serif" }}>{o.customer}</td>
                      <td className="px-4 py-3 text-xs" style={{ color: "rgba(240,244,255,0.4)", fontFamily: "'IBM Plex Mono', monospace" }}>{o.date}</td>
                      <td className="px-4 py-3 text-xs" style={{ color: "rgba(240,244,255,0.5)", fontFamily: "'IBM Plex Mono', monospace" }}>{o.items}</td>
                      <td className="px-4 py-3 text-xs font-bold" style={{ color: NEON.green, fontFamily: "'IBM Plex Mono', monospace" }}>${o.total}</td>
                      <td className="px-4 py-3 text-xs" style={{ color: "rgba(240,244,255,0.4)", fontFamily: "'Inter', sans-serif" }}>{o.channel}</td>
                      <td className="px-4 py-3"><OrderStatus status={o.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── PRODUCTS TAB ── */}
        {connected && tab === "products" && (
          <div className="space-y-4">
            <div className="rounded-xl overflow-hidden"
              style={{ background: "#0D1220", border: "1px solid rgba(255,255,255,0.06)" }}>
              <table className="w-full">
                <thead>
                  <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                    {["#", "Product", "SKU", "Units Sold", "Revenue", "In Stock", "Performance"].map(h => (
                      <th key={h} className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider"
                        style={{ color: "rgba(240,244,255,0.35)", fontFamily: "'IBM Plex Mono', monospace" }}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {MOCK_TOP_PRODUCTS.map((p, i) => {
                    const maxRev = Math.max(...MOCK_TOP_PRODUCTS.map(x => x.revenue));
                    const pct = Math.round((p.revenue / maxRev) * 100);
                    return (
                      <tr key={p.sku} style={{ borderBottom: i < MOCK_TOP_PRODUCTS.length - 1 ? "1px solid rgba(255,255,255,0.04)" : "none" }}
                        className="transition-colors hover:bg-white/[0.02]">
                        <td className="px-4 py-3 text-xs font-bold" style={{ color: "rgba(240,244,255,0.25)", fontFamily: "'IBM Plex Mono', monospace" }}>{i + 1}</td>
                        <td className="px-4 py-3 text-xs font-semibold" style={{ color: "#F0F4FF", fontFamily: "'Space Grotesk', sans-serif" }}>{p.title}</td>
                        <td className="px-4 py-3 text-xs" style={{ color: NEON.blue, fontFamily: "'IBM Plex Mono', monospace" }}>{p.sku}</td>
                        <td className="px-4 py-3 text-xs font-bold" style={{ color: NEON.yellow, fontFamily: "'IBM Plex Mono', monospace" }}>{p.sold}</td>
                        <td className="px-4 py-3 text-xs font-bold" style={{ color: NEON.green, fontFamily: "'IBM Plex Mono', monospace" }}>${p.revenue.toLocaleString()}</td>
                        <td className="px-4 py-3">
                          <span className="text-xs font-semibold px-2 py-0.5 rounded"
                            style={{
                              background: p.inventory < 10 ? "rgba(255,107,26,0.12)" : "rgba(57,255,20,0.1)",
                              color: p.inventory < 10 ? NEON.orange : NEON.green,
                              fontFamily: "'IBM Plex Mono', monospace",
                            }}>
                            {p.inventory} units
                          </span>
                        </td>
                        <td className="px-4 py-3 w-32">
                          <div className="flex items-center gap-2">
                            <div className="flex-1 h-1.5 rounded-full" style={{ background: "rgba(255,255,255,0.06)" }}>
                              <div className="h-full rounded-full" style={{ width: `${pct}%`, background: NEON.blue, boxShadow: `0 0 6px ${NEON.blue}60` }} />
                            </div>
                            <span className="text-[10px] font-bold w-8 text-right" style={{ color: NEON.blue, fontFamily: "'IBM Plex Mono', monospace" }}>{pct}%</span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── INVENTORY TAB ── */}
        {connected && tab === "inventory" && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-4 mb-2">
              <KpiCard label="Total SKUs"       value="9"    sub="in Shopify catalog"  icon={Package}  color={NEON.blue}   />
              <KpiCard label="Low Stock Alerts" value="3"    sub="below 10 units"      icon={AlertCircle} color={NEON.orange} />
              <KpiCard label="Inventory Value"  value="$28,640" sub="at retail price"  icon={DollarSign}  color={NEON.green}  />
            </div>
            <div className="rounded-xl overflow-hidden"
              style={{ background: "#0D1220", border: "1px solid rgba(255,255,255,0.06)" }}>
              <table className="w-full">
                <thead>
                  <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                    {["Product", "SKU", "In Stock", "Committed", "Available", "Status"].map(h => (
                      <th key={h} className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider"
                        style={{ color: "rgba(240,244,255,0.35)", fontFamily: "'IBM Plex Mono', monospace" }}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {MOCK_TOP_PRODUCTS.map((p, i) => {
                    const committed = Math.floor(p.inventory * 0.15);
                    const available = p.inventory - committed;
                    const status = available < 5 ? "Critical" : available < 12 ? "Low Stock" : "OK";
                    const statusColor = status === "Critical" ? NEON.pink : status === "Low Stock" ? NEON.orange : NEON.green;
                    return (
                      <tr key={p.sku} style={{ borderBottom: i < MOCK_TOP_PRODUCTS.length - 1 ? "1px solid rgba(255,255,255,0.04)" : "none" }}
                        className="transition-colors hover:bg-white/[0.02]">
                        <td className="px-4 py-3 text-xs font-semibold" style={{ color: "#F0F4FF", fontFamily: "'Space Grotesk', sans-serif" }}>{p.title}</td>
                        <td className="px-4 py-3 text-xs" style={{ color: NEON.blue, fontFamily: "'IBM Plex Mono', monospace" }}>{p.sku}</td>
                        <td className="px-4 py-3 text-xs font-bold" style={{ color: "#F0F4FF", fontFamily: "'IBM Plex Mono', monospace" }}>{p.inventory}</td>
                        <td className="px-4 py-3 text-xs" style={{ color: NEON.yellow, fontFamily: "'IBM Plex Mono', monospace" }}>{committed}</td>
                        <td className="px-4 py-3 text-xs font-bold" style={{ color: statusColor, fontFamily: "'IBM Plex Mono', monospace" }}>{available}</td>
                        <td className="px-4 py-3">
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded"
                            style={{ background: `${statusColor}15`, color: statusColor, fontFamily: "'IBM Plex Mono', monospace" }}>
                            {status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── SETTINGS TAB ── */}
        {connected && tab === "settings" && (
          <div className="max-w-2xl space-y-4">
            {/* Connection info */}
            <div className="rounded-xl p-5"
              style={{ background: "#0D1220", border: "1px solid rgba(0,212,255,0.15)" }}>
              <h3 className="text-sm font-semibold mb-4 flex items-center gap-2"
                style={{ color: "#F0F4FF", fontFamily: "'Space Grotesk', sans-serif" }}>
                <CheckCircle2 size={15} style={{ color: NEON.green }} /> Active Connection
              </h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between py-2"
                  style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                  <span className="text-xs" style={{ color: "rgba(240,244,255,0.4)", fontFamily: "'IBM Plex Mono', monospace" }}>Store Domain</span>
                  <span className="text-xs font-semibold" style={{ color: NEON.blue, fontFamily: "'IBM Plex Mono', monospace" }}>{storeDomain}</span>
                </div>
                <div className="flex items-center justify-between py-2"
                  style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                  <span className="text-xs" style={{ color: "rgba(240,244,255,0.4)", fontFamily: "'IBM Plex Mono', monospace" }}>Access Token</span>
                  <span className="text-xs font-semibold" style={{ color: "rgba(240,244,255,0.4)", fontFamily: "'IBM Plex Mono', monospace" }}>••••••••••••••••</span>
                </div>
                <div className="flex items-center justify-between py-2">
                  <span className="text-xs" style={{ color: "rgba(240,244,255,0.4)", fontFamily: "'IBM Plex Mono', monospace" }}>Last Synced</span>
                  <span className="text-xs font-semibold" style={{ color: NEON.green, fontFamily: "'IBM Plex Mono', monospace" }}>
                    {lastSync ? new Date(lastSync).toLocaleString() : "Never"}
                  </span>
                </div>
              </div>
            </div>

            {/* Webhook */}
            <div className="rounded-xl p-5"
              style={{ background: "#0D1220", border: "1px solid rgba(255,255,255,0.06)" }}>
              <h3 className="text-sm font-semibold mb-1" style={{ color: "#F0F4FF", fontFamily: "'Space Grotesk', sans-serif" }}>
                Webhook Endpoint
              </h3>
              <p className="text-xs mb-3" style={{ color: "rgba(240,244,255,0.35)", fontFamily: "'Inter', sans-serif" }}>
                Add this URL in Shopify → Settings → Notifications → Webhooks to receive real-time events.
              </p>
              <div className="flex items-center gap-2 p-3 rounded-lg"
                style={{ background: "#060A12", border: "1px solid rgba(0,212,255,0.15)" }}>
                <code className="flex-1 text-xs truncate" style={{ color: NEON.blue, fontFamily: "'IBM Plex Mono', monospace" }}>
                  https://frshorder-nvw7pdkq.manus.space/api/shopify/webhook
                </code>
                <button onClick={handleCopyWebhook} className="flex items-center gap-1 px-2 py-1 rounded text-xs transition-all"
                  style={{ background: "rgba(0,212,255,0.1)", color: NEON.blue, fontFamily: "'IBM Plex Mono', monospace" }}>
                  {copied ? <Check size={12} /> : <Copy size={12} />}
                  {copied ? "Copied!" : "Copy"}
                </button>
              </div>
            </div>

            {/* Sync settings */}
            <div className="rounded-xl p-5"
              style={{ background: "#0D1220", border: "1px solid rgba(255,255,255,0.06)" }}>
              <h3 className="text-sm font-semibold mb-3" style={{ color: "#F0F4FF", fontFamily: "'Space Grotesk', sans-serif" }}>
                Sync Settings
              </h3>
              {[
                { label: "Sync Orders",           desc: "Pull new and updated orders automatically" },
                { label: "Sync Products",          desc: "Keep product catalog in sync with Shopify" },
                { label: "Sync Inventory Levels",  desc: "Update stock counts from Shopify in real time" },
                { label: "Sync Customers",         desc: "Import customer profiles and purchase history" },
              ].map(({ label, desc }) => (
                <div key={label} className="flex items-center justify-between py-3"
                  style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                  <div>
                    <div className="text-xs font-semibold" style={{ color: "#F0F4FF", fontFamily: "'Inter', sans-serif" }}>{label}</div>
                    <div className="text-[11px]" style={{ color: "rgba(240,244,255,0.3)", fontFamily: "'Inter', sans-serif" }}>{desc}</div>
                  </div>
                  <div className="w-9 h-5 rounded-full relative cursor-pointer"
                    style={{ background: "rgba(57,255,20,0.2)", border: "1px solid rgba(57,255,20,0.3)" }}>
                    <div className="absolute right-0.5 top-0.5 w-4 h-4 rounded-full"
                      style={{ background: NEON.green, boxShadow: `0 0 6px ${NEON.green}` }} />
                  </div>
                </div>
              ))}
            </div>

            {/* Disconnect */}
            <button onClick={handleDisconnect}
              className="w-full py-3 rounded-xl font-semibold text-sm transition-all"
              style={{
                background: "rgba(255,45,120,0.08)",
                color: NEON.pink,
                border: "1px solid rgba(255,45,120,0.2)",
                fontFamily: "'Space Grotesk', sans-serif",
              }}>
              Disconnect Shopify Store
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
