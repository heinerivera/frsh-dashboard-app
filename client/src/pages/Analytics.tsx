// Analytics — Midnight Neon Theme
import { useMemo } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, RadarChart, Radar, PolarGrid, PolarAngleAxis,
  ScatterChart, Scatter, ZAxis,
} from "recharts";
import { useInventory, useProducts, useSizeMatrix } from "@/data/hooks";
import { NEON } from "@/lib/constants";
import { DEFAULT_EUR_USD, formatUSD, formatPct } from "@/lib/currency";
import { computeStats, grossMarginPct } from "@shared/stats";
import { tooltipStyle } from "@/lib/chartStyles";
import { DateRangePicker } from "@/components/DateRangePicker";
import { useFilters } from "@/contexts/FilterContext";

const PIE_COLORS = [NEON.blue, NEON.green, NEON.pink, NEON.yellow, NEON.purple, NEON.orange];

export default function Analytics() {
  const { from, to, setRange } = useFilters();
  const { data: products } = useProducts();
  const { data: sizeMatrix } = useSizeMatrix();
  const { data: inventory } = useInventory();

  const stats = useMemo(
    () => computeStats(products, sizeMatrix, inventory, { eurToUsd: DEFAULT_EUR_USD }),
    [products, sizeMatrix, inventory]
  );

  const productByRef = useMemo(() => new Map(products.map((p) => [p.ref, p])), [products]);

  const scatterData = useMemo(
    () =>
      products.map((p) => ({
        name: p.name,
        cost: p.unit_cost_eur,
        margin: grossMarginPct(p, DEFAULT_EUR_USD),
        retail: p.retail_price_usd,
        z: 80,
      })),
    [products]
  );

  const categoryData = useMemo(
    () =>
      Object.entries(
        products.reduce((acc, p) => {
          acc[p.category] = (acc[p.category] || 0) + 1;
          return acc;
        }, {} as Record<string, number>)
      ).map(([name, value]) => ({ name, value })),
    [products]
  );

  const radarData = useMemo(
    () => [
      { metric: "Fill Rate",    value: Math.round(stats.fillRate * 100) },
      { metric: "Sell-Through", value: Math.round(stats.sellThroughRate * 100) },
      { metric: "In Stock %",   value: stats.totalOrdered > 0 ? Math.round((stats.totalInStock / Math.max(stats.totalOrdered, 1)) * 100) : 0 },
      { metric: "Avg Margin",   value: Math.round(stats.avgCatalogMarginPct) },
      { metric: "Variants",     value: Math.round((stats.numColorVariants / 30) * 100) },
    ],
    [stats]
  );

  const colorData = useMemo(
    () =>
      sizeMatrix.slice(0, 12).map((r) => {
        const p = productByRef.get(r.ref);
        const totalCostEur = p ? p.unit_cost_eur * r.total : 0;
        return {
          name: `R${r.ref} ${r.color.slice(0, 6)}`,
          units: r.total,
          cost: totalCostEur,
        };
      }),
    [sizeMatrix, productByRef]
  );

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Header */}
      <div className="bg-card border-b border-border px-6 py-5 flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
            Analytics
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5" style={{ fontFamily: "'Inter', sans-serif" }}>
            Production & Performance Insights
          </p>
        </div>
        <DateRangePicker value={{ from, to }} onChange={setRange} />
      </div>

      <div className="px-6 py-5 space-y-6">
        {/* Row 1: Units by color variant + Category pie */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-card rounded-xl border border-border p-5 animate-fade-up">
            <div className="text-sm font-semibold text-foreground mb-4" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
              Units by Color Variant (Top 12)
            </div>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={colorData} barSize={14} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,212,255,0.06)" horizontal={false} />
                <XAxis type="number" tick={{ fill: "rgba(240,244,255,0.4)", fontSize: 10, fontFamily: "'IBM Plex Mono', monospace" }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name" tick={{ fill: "rgba(240,244,255,0.4)", fontSize: 9, fontFamily: "'IBM Plex Mono', monospace" }} axisLine={false} tickLine={false} width={70} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="units" fill={NEON.blue} radius={[0, 4, 4, 0]}
                  style={{ filter: `drop-shadow(0 0 4px ${NEON.blue}60)` }} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-card rounded-xl border border-border p-5 animate-fade-up">
            <div className="text-sm font-semibold text-foreground mb-4" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
              SKUs by Category
            </div>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={categoryData} cx="50%" cy="50%" outerRadius={85} innerRadius={45}
                  paddingAngle={4} dataKey="value"
                  label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}
                  labelLine={false}
                  style={{ fontSize: 11, fontFamily: "'IBM Plex Mono', monospace", fill: "rgba(240,244,255,0.7)" }}>
                  {categoryData.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]}
                      style={{ filter: `drop-shadow(0 0 6px ${PIE_COLORS[i % PIE_COLORS.length]}80)` }} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Row 2: Radar + Scatter */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-card rounded-xl border border-border p-5 animate-fade-up">
            <div className="text-sm font-semibold text-foreground mb-4" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
              Operations Health Radar
            </div>
            <ResponsiveContainer width="100%" height={240}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="rgba(0,212,255,0.1)" />
                <PolarAngleAxis dataKey="metric" tick={{ fill: "rgba(240,244,255,0.5)", fontSize: 10, fontFamily: "'IBM Plex Mono', monospace" }} />
                <Radar name="Performance" dataKey="value" stroke={NEON.blue} fill={NEON.blue} fillOpacity={0.15}
                  style={{ filter: `drop-shadow(0 0 6px ${NEON.blue}60)` }} />
                <Tooltip contentStyle={tooltipStyle} />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-card rounded-xl border border-border p-5 animate-fade-up">
            <div className="text-sm font-semibold text-foreground mb-4" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
              Cost vs. Margin Scatter
            </div>
            <ResponsiveContainer width="100%" height={240}>
              <ScatterChart>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,212,255,0.06)" />
                <XAxis dataKey="cost" name="Unit Cost €" tick={{ fill: "rgba(240,244,255,0.4)", fontSize: 10, fontFamily: "'IBM Plex Mono', monospace" }} axisLine={false} tickLine={false} label={{ value: "Unit Cost €", position: "insideBottom", offset: -2, fill: "rgba(240,244,255,0.3)", fontSize: 10 }} />
                <YAxis dataKey="margin" name="Margin %" tick={{ fill: "rgba(240,244,255,0.4)", fontSize: 10, fontFamily: "'IBM Plex Mono', monospace" }} axisLine={false} tickLine={false} label={{ value: "Margin %", angle: -90, position: "insideLeft", fill: "rgba(240,244,255,0.3)", fontSize: 10 }} />
                <ZAxis dataKey="z" range={[40, 120]} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ strokeDasharray: "3 3", stroke: "rgba(0,212,255,0.2)" }} />
                <Scatter data={scatterData} fill={NEON.green}
                  style={{ filter: `drop-shadow(0 0 6px ${NEON.green}80)` }} />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Row 3: Cost breakdown by REF */}
        <div className="bg-card rounded-xl border border-border p-5 animate-fade-up">
          <div className="text-sm font-semibold text-foreground mb-4" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
            Total Cost by REF (€)
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={colorData} barSize={18}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,212,255,0.06)" />
              <XAxis dataKey="name" tick={{ fill: "rgba(240,244,255,0.4)", fontSize: 9, fontFamily: "'IBM Plex Mono', monospace" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "rgba(240,244,255,0.4)", fontSize: 10, fontFamily: "'IBM Plex Mono', monospace" }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="cost" name="Total Cost €" fill={NEON.yellow} radius={[4, 4, 0, 0]}
                style={{ filter: `drop-shadow(0 0 4px ${NEON.yellow}60)` }} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Summary stats row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Total COGS (USD)",     value: formatUSD(stats.totalCostUsd), color: NEON.pink },
            { label: "Retail Potential",     value: formatUSD(stats.totalRetailPotentialUsd), color: NEON.green },
            { label: "Avg Catalog Margin",   value: formatPct(stats.avgCatalogMarginPct), color: NEON.purple },
            { label: "Total Color Variants", value: String(stats.numColorVariants), color: NEON.blue },
          ].map(({ label, value, color }) => (
            <div key={label} className="bg-card rounded-xl border border-border p-4 animate-fade-up text-center">
              <div className="text-xl font-bold" style={{ color, fontFamily: "'IBM Plex Mono', monospace" }}>{value}</div>
              <div className="text-xs text-muted-foreground mt-1" style={{ fontFamily: "'Inter', sans-serif" }}>{label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
