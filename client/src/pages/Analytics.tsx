// Analytics page — FRSH Tienda Madrid design
// Warm stone light / Cave charcoal dark — CSS variable based
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, RadarChart, Radar, PolarGrid, PolarAngleAxis,
  ScatterChart, Scatter, ZAxis,
} from "recharts";
import { products, sizeMatrix, orders, inventory } from "@/lib/data";
import { useTheme } from "@/contexts/ThemeContext";

const COLORS_LIGHT = ["#C8392B", "#8B7355", "#5C6B4A", "#3D5A5A", "#7A6B52", "#B5A898"];
const COLORS_DARK  = ["#E04535", "#A08B6A", "#6B8060", "#4A7070", "#8B7A60", "#C8B8A8"];

const scatterData = products.map(p => ({
  name: p.name.split(" — ")[0],
  cost: p.unit_cost,
  margin: p.margin_pct,
  retail: p.retail_price,
  z: 100,
}));

const supplierData = Array.from(new Set(orders.map(o => o.supplier))).map(sup => ({
  name: sup,
  value: orders.filter(o => o.supplier === sup).reduce((s, o) => s + o.order_total, 0),
}));

const radarData = [
  { metric: "Fill Rate",    value: Math.round((inventory.reduce((s, i) => s + i.qty_received, 0) / inventory.reduce((s, i) => s + i.qty_ordered, 0)) * 100) },
  { metric: "In Stock",     value: Math.round((inventory.filter(i => i.qty_in_stock > 0).length / inventory.length) * 100) },
  { metric: "Delivered POs",value: Math.round((orders.filter(o => o.status.includes("Delivered")).length / orders.length) * 100) },
  { metric: "On-Time",      value: Math.round((orders.filter(o => o.status.includes("Delivered")).length / orders.length) * 100) },
  { metric: "Margin",       value: Math.round(products.reduce((s, p) => s + p.margin_pct, 0) / products.length) },
];

const colorData = sizeMatrix.map(r => ({ name: `REF${r.ref} ${r.color}`, units: r.total, cost: r.total_cost || 0 }));

export default function Analytics() {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const COLORS = isDark ? COLORS_DARK : COLORS_LIGHT;

  const gridColor  = isDark ? "rgba(255,255,255,0.06)" : "#E8E4DC";
  const axisColor  = isDark ? "rgba(240,237,232,0.35)" : "#9E9890";
  const tooltipStyle = {
    fontFamily: "'Inter', sans-serif",
    fontSize: 12,
    borderRadius: 6,
    border: `1px solid ${isDark ? "rgba(255,255,255,0.1)" : "#DDD8CF"}`,
    background: isDark ? "#1E1B18" : "#F5F2EE",
    color: isDark ? "#F0EDE8" : "#1A1714",
  };

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Header */}
      <div className="bg-card border-b border-border px-6 py-5">
        <h1 className="text-2xl font-bold text-foreground" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
          Analytics
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5" style={{ fontFamily: "'Inter', sans-serif" }}>
          Order 2121 · Performance metrics and visual breakdowns
        </p>
      </div>

      <div className="px-6 py-5 grid grid-cols-1 lg:grid-cols-2 gap-5">

        {/* Units & Cost by Color Variant */}
        <div className="lg:col-span-2 bg-card rounded-lg border border-border p-5 shadow-sm animate-fade-up">
          <h3 className="font-bold text-foreground mb-1" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
            Units & Cost by Color Variant
          </h3>
          <p className="text-xs text-muted-foreground mb-4" style={{ fontFamily: "'Inter', sans-serif" }}>
            Production quantity and total cost per REF/color combination
          </p>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={colorData} barSize={20}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 10, fontFamily: "'IBM Plex Mono', monospace", fill: axisColor }}
                axisLine={false} tickLine={false} angle={-30} textAnchor="end" height={50} />
              <YAxis yAxisId="left" tick={{ fontSize: 11, fontFamily: "'IBM Plex Mono', monospace", fill: axisColor }}
                axisLine={false} tickLine={false} />
              <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11, fontFamily: "'IBM Plex Mono', monospace", fill: axisColor }}
                axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar yAxisId="left"  dataKey="units" fill={COLORS[0]} radius={[3, 3, 0, 0]} name="Units" />
              <Bar yAxisId="right" dataKey="cost"  fill={COLORS[1]} radius={[3, 3, 0, 0]} name="Cost ($)" opacity={0.8} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Supplier Share */}
        <div className="bg-card rounded-lg border border-border p-5 shadow-sm animate-fade-up-delay-1">
          <h3 className="font-bold text-foreground mb-1" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
            Supplier Share
          </h3>
          <p className="text-xs text-muted-foreground mb-4" style={{ fontFamily: "'Inter', sans-serif" }}>
            Order value distribution by supplier
          </p>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie data={supplierData} cx="50%" cy="50%" outerRadius={90} dataKey="value" paddingAngle={3}>
                {supplierData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => [`$${v.toLocaleString()}`, "Value"]} />
              <Legend iconType="circle" iconSize={8}
                formatter={(v) => <span style={{ fontFamily: "'Inter', sans-serif", fontSize: 11, color: axisColor }}>{v}</span>} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Operations Health Radar */}
        <div className="bg-card rounded-lg border border-border p-5 shadow-sm animate-fade-up-delay-2">
          <h3 className="font-bold text-foreground mb-1" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
            Operations Health
          </h3>
          <p className="text-xs text-muted-foreground mb-4" style={{ fontFamily: "'Inter', sans-serif" }}>
            Key performance metrics (% score)
          </p>
          <ResponsiveContainer width="100%" height={240}>
            <RadarChart data={radarData}>
              <PolarGrid stroke={gridColor} />
              <PolarAngleAxis dataKey="metric" tick={{ fontSize: 11, fontFamily: "'Inter', sans-serif", fill: axisColor }} />
              <Radar name="Score" dataKey="value" stroke={COLORS[0]} fill={COLORS[0]} fillOpacity={0.2} />
              <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => [`${v}%`, "Score"]} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Cost vs Margin */}
        <div className="bg-card rounded-lg border border-border p-5 shadow-sm animate-fade-up-delay-3">
          <h3 className="font-bold text-foreground mb-1" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
            Cost vs. Margin
          </h3>
          <p className="text-xs text-muted-foreground mb-4" style={{ fontFamily: "'Inter', sans-serif" }}>
            Unit cost plotted against gross margin %
          </p>
          <ResponsiveContainer width="100%" height={240}>
            <ScatterChart>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
              <XAxis dataKey="cost" name="Unit Cost" type="number" domain={[10, 20]}
                tick={{ fontSize: 11, fontFamily: "'IBM Plex Mono', monospace", fill: axisColor }}
                axisLine={false} tickLine={false}
                label={{ value: "Unit Cost ($)", position: "insideBottom", offset: -5, fontSize: 11, fill: axisColor }} />
              <YAxis dataKey="margin" name="Margin %" type="number" domain={[60, 85]}
                tick={{ fontSize: 11, fontFamily: "'IBM Plex Mono', monospace", fill: axisColor }}
                axisLine={false} tickLine={false}
                label={{ value: "Margin %", angle: -90, position: "insideLeft", fontSize: 11, fill: axisColor }} />
              <ZAxis dataKey="z" range={[60, 120]} />
              <Tooltip cursor={{ strokeDasharray: "3 3" }} contentStyle={tooltipStyle}
                formatter={(v: number, name: string) => [name === "Margin %" ? `${v.toFixed(1)}%` : `$${v}`, name]} />
              <Scatter data={scatterData} fill={COLORS[0]} opacity={0.85} />
            </ScatterChart>
          </ResponsiveContainer>
        </div>

        {/* Sold vs In Stock */}
        <div className="bg-card rounded-lg border border-border p-5 shadow-sm animate-fade-up-delay-4">
          <h3 className="font-bold text-foreground mb-1" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
            Sold vs. In Stock
          </h3>
          <p className="text-xs text-muted-foreground mb-4" style={{ fontFamily: "'Inter', sans-serif" }}>
            Units sold compared to remaining inventory per SKU
          </p>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={inventory.map(i => ({ name: i.color, sold: i.qty_sold, stock: i.qty_in_stock }))} barSize={16} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 10, fontFamily: "'IBM Plex Mono', monospace", fill: axisColor }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 10, fontFamily: "'IBM Plex Mono', monospace", fill: axisColor }} axisLine={false} tickLine={false} width={60} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="sold"  fill={COLORS[0]} radius={[0, 2, 2, 0]} name="Sold" />
              <Bar dataKey="stock" fill={COLORS[1]} radius={[0, 2, 2, 0]} name="In Stock" />
            </BarChart>
          </ResponsiveContainer>
        </div>

      </div>
    </div>
  );
}
