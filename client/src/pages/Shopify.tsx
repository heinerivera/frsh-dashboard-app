// Shopify Integration Page — Daily Digest Format

import { useState, useEffect, useCallback, useMemo, Fragment } from "react";
import {
  ShoppingBag, RefreshCw, CheckCircle2, XCircle, ExternalLink,
  Zap, AlertTriangle, Bot, TrendingUp, DollarSign,
  Package, Copy, Check, ChevronDown, ChevronUp,
  BarChart2, ShoppingCart, Trash2,
} from "lucide-react";
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell,
} from "recharts";
import { toast } from "sonner";
import type { Product, ShopifyOrder } from "@shared/schemas";
import { useProducts, useShopifyOrders } from "@/data/hooks";
import { DEMO_ORCHESTRATOR_LOGS, DEMO_REVENUE_TREND } from "@shared/demoData";
import { NEON } from "@/lib/constants";
import { DEFAULT_EUR_USD, formatUSD, formatPct } from "@/lib/currency";
import { DateRangePicker } from "@/components/DateRangePicker";
import { useFilters } from "@/contexts/FilterContext";

// ─── HELPERS ──────────────────────────────────────────────────────────────────

// Shape returned by /api/shopify/oauth/status (one row per active shop).
export interface ConnectedShop {
  shop_domain: string;
  installed_at: string;
  last_poll_at: string | null;
}

export interface OrderFinancials {
  totalCostUsd: number;
  grossProfitUsd: number;
  grossMarginPct: number;
  unmappedSkus: string[];
}

export function calcOrderFinancials(
  order: ShopifyOrder,
  products: Product[],
  fx: number = DEFAULT_EUR_USD
): OrderFinancials {
  const productBySku = new Map(products.map((p) => [p.sku, p]));
  let totalCostUsd = 0;
  const unmappedSkus: string[] = [];

  order.items.forEach((item) => {
    const prod = productBySku.get(item.sku);
    if (prod) {
      totalCostUsd += prod.unit_cost_eur * fx * item.qty;
    } else {
      // Fallback: derive cost from THIS item's price, not the order total.
      totalCostUsd += item.price * 0.35 * item.qty;
      unmappedSkus.push(item.sku);
    }
  });

  const grossProfitUsd = order.total - totalCostUsd;
  const grossMarginPct = order.total > 0 ? (grossProfitUsd / order.total) * 100 : 0;
  return { totalCostUsd, grossProfitUsd, grossMarginPct, unmappedSkus };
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
          {p.name}: {p.name === "revenue" ? formatUSD(p.value) : p.value}
        </div>
      ))}
    </div>
  );
}

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────
export default function Shopify() {
  const { from, to, setRange } = useFilters();
  const { data: products } = useProducts();
  const { data: orders } = useShopifyOrders();

  const productBySku = useMemo(() => new Map(products.map((p) => [p.sku, p])), [products]);
  const webhookUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/api/shopify/webhook`
      : "/api/shopify/webhook";

  const [tab, setTab] = useState<"digest" | "orders" | "analytics">("digest");
  const [shops, setShops] = useState<ConnectedShop[]>([]);
  const [newShopInput, setNewShopInput] = useState("");
  const [connecting, setConnecting] = useState(false);
  const [syncingFor, setSyncingFor] = useState<string | null>(null);
  const [disconnectingFor, setDisconnectingFor] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const connected = shops.length > 0;
  const [orderFilter, setOrderFilter] = useState<"all" | "fulfilled" | "unfulfilled">("all");
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);
  const [showOrchestratorAll, setShowOrchestratorAll] = useState(false);

  const apiUrl = import.meta.env.VITE_API_URL;

  // Pull connection state from the server on mount + whenever the URL's
  // `?connected=` param is present (post-OAuth bounce). The status endpoint
  // is gated by requireAuth so we attach the Clerk JWT before calling it —
  // without it the server 401s and we render "Not Connected" despite a
  // live install in the DB.
  useEffect(() => {
    if (!apiUrl) return;
    const ctrl = new AbortController();
    (async () => {
      const headers: Record<string, string> = {};
      const token = await window.Clerk?.session?.getToken().catch(() => null);
      if (token) headers.Authorization = `Bearer ${token}`;
      try {
        const r = await fetch(`${apiUrl}/api/shopify/oauth/status`, {
          credentials: "include",
          signal: ctrl.signal,
          headers,
        });
        if (!r.ok) return;
        const body = (await r.json()) as {
          enabled: boolean;
          data: ConnectedShop[];
        };
        setShops(body.data);
      } catch { /* swallow network/abort errors */ }
    })();

    // Post-OAuth success bounce sets `?connected=<shop>` — show a toast.
    const params = new URLSearchParams(window.location.search);
    const connectedShop = params.get("connected");
    if (connectedShop) {
      toast.success(`Connected to ${connectedShop}`);
      // Clean the query string so a refresh doesn't re-toast.
      window.history.replaceState({}, "", window.location.pathname);
    }

    return () => ctrl.abort();
  }, [apiUrl]);

  const handleConnect = useCallback(async () => {
    const shop = newShopInput.trim().toLowerCase();
    if (!shop) {
      toast.error("Enter your Shopify store domain first.");
      return;
    }
    if (!/^[a-z0-9][a-z0-9-]*\.myshopify\.com$/.test(shop)) {
      toast.error("Shop domain must look like your-store.myshopify.com");
      return;
    }
    if (shops.some((s) => s.shop_domain === shop)) {
      toast.error(`${shop} is already connected.`);
      return;
    }
    if (!apiUrl) {
      toast.error("Backend not configured — set VITE_API_URL and retry.");
      return;
    }
    setConnecting(true);
    // Browser redirects can't carry the Authorization header, so we attach
    // the Clerk session token as a query fallback. Server accepts it only
    // on requireAuth routes and the token is short-lived (~60s).
    const token = await window.Clerk?.session?.getToken().catch(() => null);
    const url = new URL(`${apiUrl}/api/shopify/oauth/install`);
    url.searchParams.set("shop", shop);
    if (token) url.searchParams.set("__clerk_token", token);
    window.location.href = url.toString();
  }, [newShopInput, shops, apiUrl]);

  // Soft-delete on the server (sets uninstalled_at; does not revoke the
  // Shopify-side token). Optimistically drops the shop from local state
  // after the request succeeds.
  const handleDisconnect = async (shop_domain: string) => {
    if (!apiUrl) {
      toast.error("Backend not configured.");
      return;
    }
    // TODO: swap window.confirm with AlertDialog from shadcn for theme
    // consistency — the native dialog clashes with the Midnight Neon look.
    // Kept for now because destructive friction is a feature and the UX
    // is functional.
    if (
      !window.confirm(
        `Disconnect ${shop_domain}? This stops syncing on our side. To fully uninstall the app, go to Shopify Admin → Settings → Apps.`,
      )
    ) {
      return;
    }
    setDisconnectingFor(shop_domain);
    try {
      const token = await window.Clerk?.session?.getToken().catch(() => null);
      const res = await fetch(
        `${apiUrl}/api/shopify/shops/${encodeURIComponent(shop_domain)}`,
        {
          method: "DELETE",
          credentials: "include",
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        },
      );
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.message || `Disconnect failed (${res.status})`);
      }
      setShops((prev) => prev.filter((s) => s.shop_domain !== shop_domain));
      toast.success(`Disconnected ${shop_domain}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Disconnect failed");
    } finally {
      setDisconnectingFor(null);
    }
  };

  // Manually re-runs the server-side per-shop poll. Updates local last_poll_at
  // from the server's response so the UI reflects the new timestamp without
  // a refetch.
  const handleSync = async (shop_domain: string) => {
    if (!apiUrl) {
      toast.error("Backend not configured.");
      return;
    }
    setSyncingFor(shop_domain);
    try {
      const token = await window.Clerk?.session?.getToken().catch(() => null);
      const res = await fetch(`${apiUrl}/api/shopify/sync`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ shop_domain }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.message || `Sync failed (${res.status})`);
      }
      const body = (await res.json()) as {
        last_poll_at: string;
        orders_synced: number;
      };
      setShops((prev) =>
        prev.map((s) =>
          s.shop_domain === shop_domain
            ? { ...s, last_poll_at: body.last_poll_at }
            : s,
        ),
      );
      toast.success(
        `Synced ${shop_domain} — ${body.orders_synced} order${
          body.orders_synced === 1 ? "" : "s"
        } in the last 10 minutes.`,
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Sync failed");
    } finally {
      setSyncingFor(null);
    }
  };

  // Derived stats
  const totalOrders = orders.length;
  const fulfilled = orders.filter((o) => o.status === "fulfilled").length;
  const unfulfilled = orders.filter((o) => o.status === "unfulfilled").length;
  const confirmedRevenue = orders.filter((o) => o.confirmed).reduce((s, o) => s + o.total, 0);
  const totalRevenue = orders.reduce((s, o) => s + o.total, 0);
  const fulfillRate = totalOrders > 0 ? Math.round((fulfilled / totalOrders) * 100) : 0;

  const allFinancials = useMemo(
    () => orders.map((o) => ({ ...o, ...calcOrderFinancials(o, products) })),
    [orders, products]
  );
  const totalCOGS = allFinancials.reduce((s, o) => s + o.totalCostUsd, 0);
  const totalGP = allFinancials.reduce((s, o) => s + o.grossProfitUsd, 0);
  const avgMargin = totalRevenue > 0 ? (totalGP / totalRevenue) * 100 : 0;

  const filteredOrders =
    orderFilter === "all" ? allFinancials : allFinancials.filter((o) => o.status === orderFilter);

  const orchestratorLogs = showOrchestratorAll ? DEMO_ORCHESTRATOR_LOGS : DEMO_ORCHESTRATOR_LOGS.slice(0, 5);
  const criticalCount = DEMO_ORCHESTRATOR_LOGS.filter((l) => l.severity === "critical").length;
  const mediumCount = DEMO_ORCHESTRATOR_LOGS.filter((l) => l.severity === "medium").length;
  const agentCounts = DEMO_ORCHESTRATOR_LOGS.reduce<Record<string, number>>((acc, l) => {
    acc[l.agent] = (acc[l.agent] || 0) + 1;
    return acc;
  }, {});

  // Settings tab removed — its content (connection list, token status,
  // webhook URL, disconnect) now lives in the always-visible Connected
  // Stores section above the tabs.
  const TABS = [
    { id: "digest",    label: "Daily Digest", icon: Bot },
    { id: "orders",    label: "Orders",       icon: ShoppingCart },
    { id: "analytics", label: "Analytics",    icon: BarChart2 },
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
                    <CheckCircle2 size={10} /> {shops.length} connected
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full"
                    style={{ background: "rgba(255,45,120,0.1)", color: NEON.pink, border: "1px solid rgba(255,45,120,0.2)" }}>
                    <XCircle size={10} /> Not Connected
                  </span>
                )}
              </div>
              <p className="text-sm mt-0.5" style={{ color: "rgba(240,244,255,0.4)", fontFamily: "'Inter', sans-serif" }}>
                {connected
                  ? `${shops.length} Shopify store${shops.length === 1 ? "" : "s"} syncing into FRSH`
                  : "Connect your Shopify store to sync sales, orders, and inventory"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <DateRangePicker value={{ from, to }} onChange={setRange} />
          </div>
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

        {/* ── CONNECTED STORES ── always rendered. Per-shop card with
             Sync + Open-in-Shopify + Disconnect. Replaces the old
             single-store Settings tab. Empty state is handled inline
             instead of via a separate zero-state panel so the Add Store
             form below is always visible. */}
        <div className="max-w-5xl mx-auto mb-6 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wider"
              style={{ color: "rgba(240,244,255,0.5)", fontFamily: "'IBM Plex Mono', monospace" }}>
              Connected Stores ({shops.length})
            </h2>
          </div>
          {shops.length === 0 ? (
            <div className="rounded-xl p-5 text-center"
              style={{ background: "#0D1220", border: "1px dashed rgba(0,212,255,0.2)" }}>
              <p className="text-sm" style={{ color: "rgba(240,244,255,0.5)", fontFamily: "'Inter', sans-serif" }}>
                No Shopify stores connected yet. Add one below to start syncing orders, inventory, and product changes.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              {shops.map((shop) => {
                const isSyncing = syncingFor === shop.shop_domain;
                const isDisconnecting = disconnectingFor === shop.shop_domain;
                const lastPollLabel = shop.last_poll_at
                  ? new Date(shop.last_poll_at).toLocaleString()
                  : "Awaiting first poll";
                return (
                  <div key={shop.shop_domain} className="rounded-xl p-5"
                    style={{ background: "#0D1220", border: "1px solid rgba(0,212,255,0.15)" }}>
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="min-w-0">
                        <div className="text-sm font-bold truncate" style={{ color: "#F0F4FF", fontFamily: "'Space Grotesk', sans-serif" }}>
                          {shop.shop_domain}
                        </div>
                        <div className="flex items-center gap-1.5 text-[11px] mt-1" style={{ color: NEON.green, fontFamily: "'IBM Plex Mono', monospace" }}>
                          <CheckCircle2 size={11} /> Token stored
                        </div>
                      </div>
                      <a href={`https://${shop.shop_domain}/admin`} target="_blank" rel="noopener noreferrer"
                        className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium flex-shrink-0"
                        style={{ background: "rgba(150,191,72,0.08)", color: "#96BF48", border: "1px solid rgba(150,191,72,0.2)", fontFamily: "'Inter', sans-serif" }}>
                        <ExternalLink size={11} /> Open
                      </a>
                    </div>
                    <div className="grid grid-cols-2 gap-2 mb-4 text-[11px]" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
                      <div>
                        <div style={{ color: "rgba(240,244,255,0.35)" }}>Installed</div>
                        <div style={{ color: "rgba(240,244,255,0.7)" }}>{new Date(shop.installed_at).toLocaleDateString()}</div>
                      </div>
                      <div>
                        <div style={{ color: "rgba(240,244,255,0.35)" }}>Last poll</div>
                        <div style={{ color: shop.last_poll_at ? NEON.green : "rgba(240,244,255,0.5)" }}>{lastPollLabel}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={() => handleSync(shop.shop_domain)} disabled={isSyncing || isDisconnecting}
                        className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all disabled:opacity-50"
                        style={{ background: "rgba(0,212,255,0.08)", color: NEON.blue, border: "1px solid rgba(0,212,255,0.2)", fontFamily: "'Inter', sans-serif" }}>
                        <RefreshCw size={12} className={isSyncing ? "animate-spin" : ""} />
                        {isSyncing ? "Syncing…" : "Sync Now"}
                      </button>
                      <button onClick={() => handleDisconnect(shop.shop_domain)} disabled={isSyncing || isDisconnecting}
                        className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all disabled:opacity-50 ml-auto"
                        style={{ background: "rgba(255,45,120,0.08)", color: NEON.pink, border: "1px solid rgba(255,45,120,0.2)", fontFamily: "'Inter', sans-serif" }}>
                        <Trash2 size={12} />
                        {isDisconnecting ? "Disconnecting…" : "Disconnect"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Webhook URL tip — only meaningful once ≥1 shop is installed. */}
          {connected && (
            <div className="rounded-xl p-4"
              style={{ background: "#0D1220", border: "1px solid rgba(255,255,255,0.06)" }}>
              <div className="flex items-center justify-between gap-3 mb-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider"
                  style={{ color: "rgba(240,244,255,0.5)", fontFamily: "'IBM Plex Mono', monospace" }}>
                  Webhook endpoint
                </h3>
                <p className="text-[11px]" style={{ color: "rgba(240,244,255,0.35)", fontFamily: "'Inter', sans-serif" }}>
                  Automatically registered on install — no manual step.
                </p>
              </div>
              <div className="flex items-center gap-2 p-2.5 rounded-lg"
                style={{ background: "#060A12", border: "1px solid rgba(0,212,255,0.15)" }}>
                <code className="flex-1 text-xs truncate" style={{ color: NEON.blue, fontFamily: "'IBM Plex Mono', monospace" }}>
                  {webhookUrl}
                </code>
                <button onClick={() => {
                  navigator.clipboard.writeText(webhookUrl);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                  toast.success("Copied!");
                }}
                  className="flex items-center gap-1 px-2 py-1 rounded text-xs"
                  style={{ background: "rgba(0,212,255,0.1)", color: NEON.blue, fontFamily: "'IBM Plex Mono', monospace" }}>
                  {copied ? <Check size={12} /> : <Copy size={12} />} {copied ? "Copied!" : "Copy"}
                </button>
              </div>
            </div>
          )}

          {/* ── ADD STORE FORM ── always visible, not gated on shop count.
               Header copy pivots on whether this is the first install. */}
          <div className="rounded-xl p-5"
            style={{ background: "#0D1220", border: "1px solid rgba(150,191,72,0.2)" }}>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: "rgba(150,191,72,0.12)", border: "1px solid rgba(150,191,72,0.2)" }}>
                <ShoppingBag size={18} style={{ color: "#96BF48" }} />
              </div>
              <div>
                <h3 className="text-sm font-bold" style={{ color: "#F0F4FF", fontFamily: "'Space Grotesk', sans-serif" }}>
                  {connected ? "Add another store" : "Connect your first Shopify store"}
                </h3>
                <p className="text-[11px] mt-0.5" style={{ color: "rgba(240,244,255,0.4)", fontFamily: "'Inter', sans-serif" }}>
                  You'll be redirected to Shopify to authorize access. Tokens are stored encrypted; webhooks auto-register on install.
                </p>
              </div>
            </div>
            <div className="flex items-stretch gap-2 flex-wrap">
              <div className="flex-1 min-w-[240px] flex items-center rounded-lg overflow-hidden"
                style={{ border: "1px solid rgba(0,212,255,0.2)", background: "#060A12" }}>
                <span className="px-3 py-2 text-sm border-r"
                  style={{ color: "rgba(240,244,255,0.3)", borderColor: "rgba(0,212,255,0.1)", fontFamily: "'IBM Plex Mono', monospace" }}>https://</span>
                <input value={newShopInput}
                  onChange={(e) => setNewShopInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !connecting) handleConnect();
                  }}
                  placeholder="your-store.myshopify.com"
                  className="flex-1 px-3 py-2 text-sm bg-transparent focus:outline-none"
                  style={{ color: "#F0F4FF", fontFamily: "'IBM Plex Mono', monospace" }} />
              </div>
              <button onClick={handleConnect} disabled={connecting}
                className="flex items-center justify-center gap-2 px-4 py-2 rounded-lg font-semibold text-sm transition-all"
                style={{ background: connecting ? "rgba(150,191,72,0.2)" : "#96BF48", color: connecting ? "#96BF48" : "#000",
                  fontFamily: "'Space Grotesk', sans-serif", boxShadow: connecting ? "none" : "0 0 16px rgba(150,191,72,0.25)" }}>
                {connecting ? <><RefreshCw size={14} className="animate-spin" /> Redirecting…</> : <><Zap size={14} /> Install</>}
              </button>
            </div>
          </div>
        </div>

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
                { label: "Total Orders",      value: totalOrders.toString(),             color: NEON.blue,   icon: ShoppingCart,  sub: "Apr 16–17" },
                { label: "Fulfilled",         value: `${fulfilled} ✅`,                  color: NEON.green,  icon: CheckCircle2,  sub: `${fulfillRate}% rate` },
                { label: "Unfulfilled",       value: `${unfulfilled} ⚠️`,                color: NEON.yellow, icon: AlertTriangle, sub: "Paid · at risk" },
                { label: "Confirmed Revenue", value: formatUSD(confirmedRevenue, true),  color: NEON.green,  icon: DollarSign,    sub: "verified orders" },
                { label: "Total COGS",        value: formatUSD(totalCOGS, true),         color: NEON.orange, icon: Package,       sub: "at unit cost" },
                { label: "Avg Gross Margin",  value: formatPct(avgMargin),               color: NEON.purple, icon: TrendingUp,    sub: "across all orders" },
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
              <div className="rounded-xl p-5" style={{ background: "#0D1220", border: "1px solid rgba(255,255,255,0.06)" }}>
                <h3 className="text-sm font-bold mb-4 flex items-center gap-2"
                  style={{ color: "#F0F4FF", fontFamily: "'Space Grotesk', sans-serif" }}>
                  <ShoppingBag size={15} style={{ color: "#96BF48" }} /> Fulfillment Breakdown
                </h3>
                <div className="space-y-3">
                  {[
                    { label: "Fulfilled (PAID)",   count: fulfilled,   pct: fulfillRate,       color: NEON.green },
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

              <div className="rounded-xl p-5" style={{ background: "#0D1220", border: "1px solid rgba(255,255,255,0.06)" }}>
                <h3 className="text-sm font-bold mb-4 flex items-center gap-2"
                  style={{ color: "#F0F4FF", fontFamily: "'Space Grotesk', sans-serif" }}>
                  <DollarSign size={15} style={{ color: NEON.green }} /> Revenue — Orchestrator Confirmed
                </h3>
                <div className="space-y-2 mb-4">
                  {orders.filter((o) => o.confirmed).map((o, i) => {
                    const fin = calcOrderFinancials(o, products);
                    return (
                      <div key={o.id} className="flex items-center justify-between py-2"
                        style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold" style={{ color: NEON.blue, fontFamily: "'IBM Plex Mono', monospace" }}>#{i + 1}</span>
                          <span className="text-xs font-semibold" style={{ color: "#F0F4FF", fontFamily: "'IBM Plex Mono', monospace" }}>Order {o.number}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-xs font-bold" style={{ color: NEON.green, fontFamily: "'IBM Plex Mono', monospace" }}>{formatUSD(o.total, true)}</span>
                          <span className="text-[10px]" style={{ color: NEON.yellow, fontFamily: "'IBM Plex Mono', monospace" }}>
                            GP: {formatUSD(fin.grossProfitUsd, true)} ({formatPct(fin.grossMarginPct)})
                          </span>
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
                    {formatUSD(confirmedRevenue, true)}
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
                    {DEMO_ORCHESTRATOR_LOGS.length} Logs
                  </span>
                </div>
              </div>

              <div className="flex gap-3 mb-4 flex-wrap">
                {Object.entries(agentCounts).map(([agent, count]) => (
                  <span key={agent} className="text-[11px] px-2 py-1 rounded"
                    style={{ background: "rgba(191,95,255,0.08)", color: NEON.purple, border: "1px solid rgba(191,95,255,0.15)", fontFamily: "'IBM Plex Mono', monospace" }}>
                    🔹 {agent} — {count} activations
                  </span>
                ))}
              </div>

              <div className="space-y-2">
                {orchestratorLogs.map((log) => (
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
              {DEMO_ORCHESTRATOR_LOGS.length > 5 && (
                <button onClick={() => setShowOrchestratorAll(!showOrchestratorAll)}
                  className="mt-3 flex items-center gap-1 text-xs"
                  style={{ color: NEON.blue, fontFamily: "'Inter', sans-serif" }}>
                  {showOrchestratorAll ? <><ChevronUp size={12} /> Show less</> : <><ChevronDown size={12} /> Show all {DEMO_ORCHESTRATOR_LOGS.length} logs</>}
                </button>
              )}
            </div>
          </div>
        )}

        {/* ── ORDERS TAB — with full financials ── */}
        {connected && tab === "orders" && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { label: "Total Revenue",    value: formatUSD(totalRevenue, true), color: NEON.green  },
                { label: "Total COGS",       value: formatUSD(totalCOGS, true),    color: NEON.orange },
                { label: "Gross Profit",     value: formatUSD(totalGP, true),      color: NEON.blue   },
                { label: "Avg Gross Margin", value: formatPct(avgMargin),          color: NEON.purple },
              ].map(({ label, value, color }) => (
                <div key={label} className="rounded-xl px-4 py-3 flex items-center justify-between"
                  style={{ background: "#0D1220", border: "1px solid rgba(255,255,255,0.06)" }}>
                  <span className="text-xs" style={{ color: "rgba(240,244,255,0.4)", fontFamily: "'Inter', sans-serif" }}>{label}</span>
                  <span className="text-sm font-bold" style={{ color, fontFamily: "'IBM Plex Mono', monospace" }}>{value}</span>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {(["all", "fulfilled", "unfulfilled"] as const).map((f) => (
                <button key={f} onClick={() => setOrderFilter(f)}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all"
                  style={{
                    background: orderFilter === f ? "rgba(0,212,255,0.12)" : "rgba(255,255,255,0.03)",
                    color: orderFilter === f ? NEON.blue : "rgba(240,244,255,0.4)",
                    border: orderFilter === f ? "1px solid rgba(0,212,255,0.2)" : "1px solid rgba(255,255,255,0.06)",
                    fontFamily: "'Inter', sans-serif",
                  }}>
                  {f === "all" ? `All (${orders.length})` : f === "fulfilled" ? `Fulfilled (${fulfilled})` : `Unfulfilled (${unfulfilled})`}
                </button>
              ))}
            </div>

            <div className="rounded-xl overflow-hidden"
              style={{ background: "#0D1220", border: "1px solid rgba(255,255,255,0.06)" }}>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                      {["Order", "Customer", "Date", "Status", "Retail $", "Unit Cost $", "Gross Profit", "Gross Margin", ""].map((h) => (
                        <th key={h} className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider whitespace-nowrap"
                          style={{ color: "rgba(240,244,255,0.35)", fontFamily: "'IBM Plex Mono', monospace" }}>
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filteredOrders.length === 0 && (
                      <tr>
                        <td colSpan={9} className="text-center py-10" style={{ color: "rgba(240,244,255,0.35)", fontFamily: "'Inter', sans-serif" }}>
                          No orders match this filter.
                        </td>
                      </tr>
                    )}
                    {filteredOrders.map((o) => {
                      const isExpanded = expandedOrder === o.id;
                      const marginColor = o.grossMarginPct >= 60 ? NEON.green : o.grossMarginPct >= 40 ? NEON.yellow : NEON.pink;
                      return (
                        <Fragment key={o.id}>
                          <tr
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
                            <td className="px-4 py-3 text-xs font-bold" style={{ color: NEON.green, fontFamily: "'IBM Plex Mono', monospace" }}>{formatUSD(o.total, true)}</td>
                            <td className="px-4 py-3 text-xs font-semibold" style={{ color: NEON.orange, fontFamily: "'IBM Plex Mono', monospace" }}>{formatUSD(o.totalCostUsd, true)}</td>
                            <td className="px-4 py-3 text-xs font-bold" style={{ color: NEON.blue, fontFamily: "'IBM Plex Mono', monospace" }}>{formatUSD(o.grossProfitUsd, true)}</td>
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-2">
                                <div className="w-16 h-1.5 rounded-full" style={{ background: "rgba(255,255,255,0.06)" }}>
                                  <div className="h-full rounded-full" style={{ width: `${Math.min(o.grossMarginPct, 100)}%`, background: marginColor }} />
                                </div>
                                <span className="text-xs font-bold" style={{ color: marginColor, fontFamily: "'IBM Plex Mono', monospace" }}>
                                  {formatPct(o.grossMarginPct)}
                                </span>
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              {isExpanded ? <ChevronUp size={13} style={{ color: "rgba(240,244,255,0.3)" }} /> : <ChevronDown size={13} style={{ color: "rgba(240,244,255,0.3)" }} />}
                            </td>
                          </tr>
                          {isExpanded && (
                            <tr style={{ background: "rgba(0,212,255,0.03)" }}>
                              <td colSpan={9} className="px-6 py-3">
                                <div className="text-xs font-semibold mb-2" style={{ color: "rgba(240,244,255,0.5)", fontFamily: "'IBM Plex Mono', monospace" }}>
                                  LINE ITEMS
                                </div>
                                <div className="space-y-1.5">
                                  {o.items.map((item, j) => {
                                    const prod = productBySku.get(item.sku);
                                    const itemCostUsd = prod ? prod.unit_cost_eur * DEFAULT_EUR_USD * item.qty : item.price * 0.35 * item.qty;
                                    const itemGP = item.price - itemCostUsd;
                                    const itemMgn = item.price > 0 ? (itemGP / item.price) * 100 : 0;
                                    return (
                                      <div key={j} className="flex items-center gap-4 py-1.5 px-3 rounded"
                                        style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.04)" }}>
                                        <span className="text-[11px] font-bold w-28" style={{ color: NEON.blue, fontFamily: "'IBM Plex Mono', monospace" }}>{item.sku}</span>
                                        <span className="text-[11px] flex-1" style={{ color: "rgba(240,244,255,0.6)", fontFamily: "'Inter', sans-serif" }}>
                                          {prod?.name ?? item.sku} ×{item.qty}
                                        </span>
                                        <span className="text-[11px]" style={{ color: NEON.green, fontFamily: "'IBM Plex Mono', monospace" }}>Retail: {formatUSD(item.price, true)}</span>
                                        <span className="text-[11px]" style={{ color: NEON.orange, fontFamily: "'IBM Plex Mono', monospace" }}>Cost: {formatUSD(itemCostUsd, true)}</span>
                                        <span className="text-[11px]" style={{ color: NEON.blue, fontFamily: "'IBM Plex Mono', monospace" }}>GP: {formatUSD(itemGP, true)}</span>
                                        <span className="text-[11px] font-bold" style={{ color: itemMgn >= 60 ? NEON.green : NEON.yellow, fontFamily: "'IBM Plex Mono', monospace" }}>
                                          {formatPct(itemMgn)}
                                        </span>
                                      </div>
                                    );
                                  })}
                                </div>
                              </td>
                            </tr>
                          )}
                        </Fragment>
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
                <AreaChart data={DEMO_REVENUE_TREND} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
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
                  <Tooltip formatter={(v: number) => formatPct(v)}
                    contentStyle={{ background: "#0D1220", border: "1px solid rgba(0,212,255,0.2)", borderRadius: 8, fontFamily: "'IBM Plex Mono', monospace", fontSize: 11 }} />
                  <Bar dataKey="grossMarginPct" name="Gross Margin" radius={[3, 3, 0, 0]}>
                    {allFinancials.slice(0, 12).map((o, i) => (
                      <Cell key={i} fill={o.grossMarginPct >= 60 ? NEON.green : o.grossMarginPct >= 40 ? NEON.yellow : NEON.pink} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
