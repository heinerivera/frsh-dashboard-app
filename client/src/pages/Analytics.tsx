// Analytics page — Clean-Room Operations design
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, RadarChart, Radar, PolarGrid, PolarAngleAxis,
  ScatterChart, Scatter, ZAxis,
} from "recharts";
import { products, sizeMatrix, orders, inventory, categoryColors } from "@/lib/data";

const COLORS = ["#0E4D4D", "#E8533A", "#4A6741", "#7C3D2E", "#1A6B6B", "#C4A35A"];

// Cost vs Margin scatter data
const scatterData = products.map(p => ({
  name: p.name.split(" — ")[0],
  cost: p.unit_cost,
  margin: p.margin_pct,
  retail: p.retail_price,
  z: 100,
}));

// Supplier share
const supplierData = Array.from(new Set(orders.map(o => o.supplier))).map(sup => ({
  name: sup,
  value: orders.filter(o => o.supplier === sup).reduce((s, o) => s + o.order_total, 0),
}));

// Inventory health radar
const radarData = [
  { metric: "Fill Rate", value: Math.round((inventory.reduce((s, i) => s + i.qty_received, 0) / inventory.reduce((s, i) => s + i.qty_ordered, 0)) * 100) },
  { metric: "In Stock", value: Math.round((inventory.filter(i => i.qty_in_stock > 0).length / inventory.length) * 100) },
  { metric: "Delivered POs", value: Math.round((orders.filter(o => o.status.includes("Delivered")).length / orders.length) * 100) },
  { metric: "On-Time", value: Math.round((orders.filter(o => o.status.includes("Delivered")).length / orders.length) * 100) },
  { metric: "Margin", value: Math.round(products.reduce((s, p) => s + p.margin_pct, 0) / products.length) },
];

// Units by color
const colorData = sizeMatrix.map(r => ({ name: `REF${r.ref} ${r.color}`, units: r.total, cost: r.total_cost || 0 }));

export default function Analytics() {
  return (
    <div className="flex flex-col min-h-screen bg-[#FAFAF8]">
      {/* Header */}
      <div className="bg-white border-b border-[#E5E3DF] px-6 py-5">
        <h1 className="text-2xl font-bold text-[#1C1C1E]" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
          Analytics
        </h1>
        <p className="text-sm text-[#9CA3AF] mt-0.5" style={{ fontFamily: "'Inter', sans-serif" }}>
          Order 2121 · Performance metrics and visual breakdowns
        </p>
      </div>

      <div className="px-6 py-5 grid grid-cols-1 lg:grid-cols-2 gap-5">

        {/* Units & Cost by Color Variant */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-[#E5E3DF] p-5 shadow-sm animate-fade-up">
          <h3 className="font-bold text-[#1C1C1E] mb-1" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
            Units & Cost by Color Variant
          </h3>
          <p className="text-xs text-[#9CA3AF] mb-4" style={{ fontFamily: "'Inter', sans-serif" }}>
            Production quantity and total cost per REF/color combination
          </p>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={colorData} barSize={20}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F4F3F0" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 10, fontFamily: "'IBM Plex Mono', monospace", fill: "#6B7280" }}
                axisLine={false} tickLine={false} angle={-30} textAnchor="end" height={50} />
              <YAxis yAxisId="left" tick={{ fontSize: 11, fontFamily: "'IBM Plex Mono', monospace", fill: "#9CA3AF" }}
                axisLine={false} tickLine={false} />
              <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11, fontFamily: "'IBM Plex Mono', monospace", fill: "#9CA3AF" }}
                axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ fontFamily: "'Inter', sans-serif", fontSize: 12, borderRadius: 8, border: "1px solid #E5E3DF" }} />
              <Bar yAxisId="left" dataKey="units" fill="#0E4D4D" radius={[3, 3, 0, 0]} name="Units" />
              <Bar yAxisId="right" dataKey="cost" fill="#E8533A" radius={[3, 3, 0, 0]} name="Cost ($)" opacity={0.7} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Supplier Share */}
        <div className="bg-white rounded-xl border border-[#E5E3DF] p-5 shadow-sm animate-fade-up-delay-1">
          <h3 className="font-bold text-[#1C1C1E] mb-1" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
            Supplier Share
          </h3>
          <p className="text-xs text-[#9CA3AF] mb-4" style={{ fontFamily: "'Inter', sans-serif" }}>
            Order value distribution by supplier
          </p>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie data={supplierData} cx="50%" cy="50%" outerRadius={90} dataKey="value" paddingAngle={3}>
                {supplierData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ fontFamily: "'Inter', sans-serif", fontSize: 12, borderRadius: 8 }}
                formatter={(v: number) => [`$${v.toLocaleString()}`, "Value"]} />
              <Legend iconType="circle" iconSize={8}
                formatter={(v) => <span style={{ fontFamily: "'Inter', sans-serif", fontSize: 11 }}>{v}</span>} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Operations Health Radar */}
        <div className="bg-white rounded-xl border border-[#E5E3DF] p-5 shadow-sm animate-fade-up-delay-2">
          <h3 className="font-bold text-[#1C1C1E] mb-1" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
            Operations Health
          </h3>
          <p className="text-xs text-[#9CA3AF] mb-4" style={{ fontFamily: "'Inter', sans-serif" }}>
            Key performance metrics (% score)
          </p>
          <ResponsiveContainer width="100%" height={240}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="#E5E3DF" />
              <PolarAngleAxis dataKey="metric" tick={{ fontSize: 11, fontFamily: "'Inter', sans-serif", fill: "#6B7280" }} />
              <Radar name="Score" dataKey="value" stroke="#0E4D4D" fill="#0E4D4D" fillOpacity={0.25} />
              <Tooltip contentStyle={{ fontFamily: "'Inter', sans-serif", fontSize: 12, borderRadius: 8 }}
                formatter={(v: number) => [`${v}%`, "Score"]} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Cost vs Margin */}
        <div className="bg-white rounded-xl border border-[#E5E3DF] p-5 shadow-sm animate-fade-up-delay-3">
          <h3 className="font-bold text-[#1C1C1E] mb-1" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
            Cost vs. Margin
          </h3>
          <p className="text-xs text-[#9CA3AF] mb-4" style={{ fontFamily: "'Inter', sans-serif" }}>
            Unit cost plotted against gross margin %
          </p>
          <ResponsiveContainer width="100%" height={240}>
            <ScatterChart>
              <CartesianGrid strokeDasharray="3 3" stroke="#F4F3F0" />
              <XAxis dataKey="cost" name="Unit Cost" type="number" domain={[10, 20]}
                tick={{ fontSize: 11, fontFamily: "'IBM Plex Mono', monospace", fill: "#9CA3AF" }}
                axisLine={false} tickLine={false}
                label={{ value: "Unit Cost ($)", position: "insideBottom", offset: -5, fontSize: 11, fill: "#9CA3AF" }} />
              <YAxis dataKey="margin" name="Margin %" type="number" domain={[60, 85]}
                tick={{ fontSize: 11, fontFamily: "'IBM Plex Mono', monospace", fill: "#9CA3AF" }}
                axisLine={false} tickLine={false}
                label={{ value: "Margin %", angle: -90, position: "insideLeft", fontSize: 11, fill: "#9CA3AF" }} />
              <ZAxis dataKey="z" range={[60, 120]} />
              <Tooltip cursor={{ strokeDasharray: "3 3" }}
                contentStyle={{ fontFamily: "'Inter', sans-serif", fontSize: 12, borderRadius: 8 }}
                formatter={(v: number, name: string) => [name === "Margin %" ? `${v.toFixed(1)}%` : `$${v}`, name]} />
              <Scatter data={scatterData} fill="#E8533A" opacity={0.8} />
            </ScatterChart>
          </ResponsiveContainer>
        </div>

        {/* Inventory sold vs in-stock */}
        <div className="bg-white rounded-xl border border-[#E5E3DF] p-5 shadow-sm animate-fade-up-delay-4">
          <h3 className="font-bold text-[#1C1C1E] mb-1" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
            Sold vs. In Stock
          </h3>
          <p className="text-xs text-[#9CA3AF] mb-4" style={{ fontFamily: "'Inter', sans-serif" }}>
            Units sold compared to remaining inventory per SKU
          </p>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={inventory.map(i => ({ name: i.color, sold: i.qty_sold, stock: i.qty_in_stock }))} barSize={16} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#F4F3F0" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 10, fontFamily: "'IBM Plex Mono', monospace", fill: "#9CA3AF" }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 10, fontFamily: "'IBM Plex Mono', monospace", fill: "#6B7280" }} axisLine={false} tickLine={false} width={60} />
              <Tooltip contentStyle={{ fontFamily: "'Inter', sans-serif", fontSize: 12, borderRadius: 8 }} />
              <Bar dataKey="sold" fill="#E8533A" radius={[0, 2, 2, 0]} name="Sold" />
              <Bar dataKey="stock" fill="#0E4D4D" radius={[0, 2, 2, 0]} name="In Stock" />
            </BarChart>
          </ResponsiveContainer>
        </div>

      </div>
    </div>
  );
}
