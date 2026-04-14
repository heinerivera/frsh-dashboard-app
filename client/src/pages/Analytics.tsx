// Analytics — Midnight Neon Theme
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, RadarChart, Radar, PolarGrid, PolarAngleAxis,
  ScatterChart, Scatter, ZAxis,
} from "recharts";
import { products, sizeMatrix, inventory, stats, NEON } from "@/lib/data";

const tooltipStyle = {
  fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, borderRadius: 8,
  border: "1px solid rgba(0,212,255,0.2)",
  background: "#0D1220",
  color: "#F0F4FF",
};

const scatterData = products.map(p => ({
  name: p.name.split(" — ")[0],
  cost: p.unit_cost,
  margin: p.margin_pct,
  retail: p.retail_price,
  z: 80,
}));

const categoryData = Object.entries(
  products.reduce((acc, p) => {
    if (!acc[p.category]) acc[p.category] = 0;
    acc[p.category]++;
    return acc;
  }, {} as Record<string, number>)
).map(([name, value]) => ({ name, value }));

const radarData = [
  { metric: "Fill Rate",    value: stats.totalOrdered > 0 ? Math.round((stats.totalReceived / stats.totalOrdered) * 100) : 0 },
  { metric: "Sell-Through", value: stats.totalReceived > 0 ? Math.round((stats.totalSold / Math.max(stats.totalReceived, 1)) * 100) : 0 },
  { metric: "In Stock %",   value: stats.totalOrdered > 0 ? Math.round((stats.totalInStock / Math.max(stats.totalOrdered, 1)) * 100) : 0 },
  { metric: "Avg Margin",   value: Math.round(stats.avgMargin) },
  { metric: "Variants",     value: Math.round((stats.numColorVariants / 30) * 100) },
];

const colorData = sizeMatrix.slice(0, 12).map(r => ({
  name: `R${r.ref} ${r.color.slice(0, 6)}`,
  units: r.total,
  cost: r.total_cost || 0,
}));

const PIE_COLORS = [NEON.blue, NEON.green, NEON.pink, NEON.yellow, NEON.purple, NEON.orange];

export default function Analytics() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Header */}
      <div className="bg-card border-b border-border px-6 py-5">
        <h1 className="text-2xl font-bold text-foreground" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
          Analytics
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5" style={{ fontFamily: "'Inter', sans-serif" }}>
          2026 Collection — Production & Performance Insights
        </p>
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
                <Bar dataKey="units" fill={NEON.blue} radius={[0,4,4,0]}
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
                  label={({ name, percent }) => `${name} ${(percent*100).toFixed(0)}%`}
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
              <Bar dataKey="cost" name="Total Cost €" fill={NEON.yellow} radius={[4,4,0,0]}
                style={{ filter: `drop-shadow(0 0 4px ${NEON.yellow}60)` }} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Summary stats row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Total COGS",            value: `€${stats.totalCost.toLocaleString()}`,                    color: NEON.pink },
            { label: "Retail Potential",       value: `$${Math.round(stats.totalRetailPotential).toLocaleString()}`, color: NEON.green },
            { label: "Avg Margin",             value: `${stats.avgMargin.toFixed(1)}%`,                          color: NEON.purple },
            { label: "Total Color Variants",   value: stats.numColorVariants,                                    color: NEON.blue },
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
