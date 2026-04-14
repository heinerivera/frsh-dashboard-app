// FRSH CO — Order 2121 · 2026 Production Data
// Source: FRSHORDER2121Optimized04142026.xlsx (master)
// Theme: Midnight Neon — #080C14 bg · #00D4FF cyan · #39FF14 green · #FF2D78 pink · #BF5FFF purple · #FFE600 yellow

// ─── LOGO ────────────────────────────────────────────────────────────────────
export const FRSH_LOGO_URL = "https://d2xsxph8kpxj0f.cloudfront.net/310519663249583492/NVw7PDKQS4ckS46k3hXjbf/frsh-logo_e0be0889.webp";

// ─── SETTINGS (from workbook Dashboard tab) ──────────────────────────────────
export const settings = {
  eurUsd: 1.08,
  currency: "EUR" as "EUR" | "USD",
  reorderAlertPct: 0.30,
  orderNumbers: [2120, 2121],
  season: "2026 — SS26 / FW26",
};

// ─── TYPES ────────────────────────────────────────────────────────────────────
export interface Product {
  sku: string;
  name: string;
  category: string;
  color: string;
  material: string;
  unit_cost: number;
  retail_price: number;
  margin_pct: number;
  season: string;
  launch_date: string;
  lifecycle: string;
  notes: string;
}

export interface SizeRow {
  ref: number;
  color: string;
  xs: number; s: number; m: number; l: number; xl: number; xxl: number;
  total: number;
  unit_cost: number | null;
  total_cost: number | null;
  status: string | null;
  ship_date: string | null;
  retail_eur: number | null;
  margin_pct: number | null;
}

export interface InventoryRow {
  order: number;
  ref: string;
  product: string;
  color: string;
  unit_cost: number;
  retail: number;
  ordered: number;
  order_date: string | null;
  ship_date: string | null;
  received: number;
  pr_store: number;
  web: number;
  madrid: number;
  total_sold: number;
  seeded: number;
  faulty: number;
  claim_status: string | null;
  in_stock: number;
  stock_pct: number;
  status: string;
  revenue: number;
  cogs: number;
  gross_profit: number;
  seed_cost: number;
}

// ─── PRODUCT CATALOG (from workbook) ─────────────────────────────────────────
export const products: Product[] = [
  { sku:"FRSH-001-NVY", name:"Classic Tee — REF 1",       category:"Tops",      color:"Navy",  material:"100% Cotton",   unit_cost:12.5,  retail_price:34.99, margin_pct:64.3, season:"SS26", launch_date:"2026-03-15", lifecycle:"Active",     notes:"Core collection piece" },
  { sku:"FRSH-001-GRY", name:"Classic Tee — REF 1",       category:"Tops",      color:"Gray",  material:"100% Cotton",   unit_cost:12.5,  retail_price:34.99, margin_pct:64.3, season:"SS26", launch_date:"2026-03-15", lifecycle:"Active",     notes:"Core collection piece" },
  { sku:"FRSH-002-BLK", name:"Essential Polo — REF 2",    category:"Tops",      color:"Black", material:"Pique Cotton",  unit_cost:14.0,  retail_price:44.99, margin_pct:68.9, season:"SS26", launch_date:"2026-04-01", lifecycle:"Active",     notes:"Premium line" },
  { sku:"FRSH-002-GRY", name:"Essential Polo — REF 2",    category:"Tops",      color:"Gray",  material:"Pique Cotton",  unit_cost:14.0,  retail_price:44.99, margin_pct:68.9, season:"SS26", launch_date:"2026-04-01", lifecycle:"Active",     notes:"Premium line" },
  { sku:"FRSH-002-NVY", name:"Essential Polo — REF 2",    category:"Tops",      color:"Navy",  material:"Pique Cotton",  unit_cost:14.0,  retail_price:44.99, margin_pct:68.9, season:"SS26", launch_date:"2026-04-15", lifecycle:"Pre-Launch", notes:"Premium line" },
  { sku:"FRSH-003-OLV", name:"Utility Jacket — REF 3",    category:"Outerwear", color:"Olive", material:"Ripstop Nylon", unit_cost:38.0,  retail_price:129.99,margin_pct:70.8, season:"FW26", launch_date:"2026-09-01", lifecycle:"Pre-Launch", notes:"FW26 hero piece" },
  { sku:"FRSH-003-BLK", name:"Utility Jacket — REF 3",    category:"Outerwear", color:"Black", material:"Ripstop Nylon", unit_cost:38.0,  retail_price:129.99,margin_pct:70.8, season:"FW26", launch_date:"2026-09-01", lifecycle:"Pre-Launch", notes:"FW26 hero piece" },
  { sku:"FRSH-004-CRM", name:"Knit Sweater — REF 4",      category:"Knitwear",  color:"Cream", material:"Merino Wool",   unit_cost:28.5,  retail_price:89.99, margin_pct:68.3, season:"FW26", launch_date:"2026-10-01", lifecycle:"Pre-Launch", notes:"FW26 knitwear" },
  { sku:"FRSH-004-NVY", name:"Knit Sweater — REF 4",      category:"Knitwear",  color:"Navy",  material:"Merino Wool",   unit_cost:28.5,  retail_price:89.99, margin_pct:68.3, season:"FW26", launch_date:"2026-10-01", lifecycle:"Pre-Launch", notes:"FW26 knitwear" },
];

// ─── SIZE MATRIX (from workbook) ──────────────────────────────────────────────
export const sizeMatrix: SizeRow[] = [
  // REF 1 — Classic Tee
  { ref:1, color:"NAVY",  xs:0, s:23, m:27, l:27, xl:23, xxl:0, total:100, unit_cost:12.5, total_cost:1250, status:"In Production", ship_date:"2026-03-15", retail_eur:129.6, margin_pct:90.4 },
  { ref:1, color:"GRAY",  xs:0, s:23, m:27, l:27, xl:23, xxl:0, total:100, unit_cost:12.5, total_cost:1250, status:"In Production", ship_date:"2026-03-15", retail_eur:129.6, margin_pct:90.4 },
  // REF 2 — Essential Polo
  { ref:2, color:"BLACK", xs:0, s:23, m:27, l:27, xl:23, xxl:0, total:100, unit_cost:14.0, total_cost:1400, status:"Ordered",       ship_date:"2026-04-01", retail_eur:111.1, margin_pct:87.4 },
  { ref:2, color:"GRAY",  xs:0, s:23, m:27, l:27, xl:23, xxl:0, total:100, unit_cost:14.0, total_cost:1400, status:"Ordered",       ship_date:"2026-04-01", retail_eur:111.1, margin_pct:87.4 },
  { ref:2, color:"NAVY",  xs:0, s:23, m:27, l:27, xl:23, xxl:0, total:100, unit_cost:14.0, total_cost:1400, status:"Pending",       ship_date:"2026-04-15", retail_eur:111.1, margin_pct:87.4 },
  // REF 3 — Utility Jacket
  { ref:3, color:"OLIVE", xs:0, s:20, m:30, l:30, xl:20, xxl:0, total:100, unit_cost:38.0, total_cost:3800, status:"Pending",       ship_date:"2026-09-01", retail_eur:120.4, margin_pct:68.4 },
  { ref:3, color:"BLACK", xs:0, s:20, m:30, l:30, xl:20, xxl:0, total:100, unit_cost:38.0, total_cost:3800, status:"Pending",       ship_date:"2026-09-01", retail_eur:120.4, margin_pct:68.4 },
  // REF 4 — Knit Sweater
  { ref:4, color:"CREAM", xs:0, s:20, m:30, l:30, xl:20, xxl:0, total:100, unit_cost:28.5, total_cost:2850, status:"Pending",       ship_date:"2026-10-01", retail_eur:83.3,  margin_pct:65.8 },
  { ref:4, color:"NAVY",  xs:0, s:20, m:30, l:30, xl:20, xxl:0, total:100, unit_cost:28.5, total_cost:2850, status:"Pending",       ship_date:"2026-10-01", retail_eur:83.3,  margin_pct:65.8 },
  // ORDER 2120 — additional refs from workbook
  { ref:5, color:"WHITE",          xs:0, s:23, m:27, l:27, xl:23, xxl:0, total:100, unit_cost:15.1, total_cost:1510, status:"Awaiting Shipment", ship_date:null, retail_eur:60.2, margin_pct:74.9 },
  { ref:5, color:"NAVY DESGASTADO",xs:0, s:23, m:27, l:27, xl:23, xxl:0, total:100, unit_cost:15.1, total_cost:1510, status:"Awaiting Shipment", ship_date:null, retail_eur:60.2, margin_pct:74.9 },
  { ref:5, color:"PLOMO DESGASTADO",xs:0,s:23, m:27, l:27, xl:23, xxl:0, total:100, unit_cost:15.1, total_cost:1510, status:"Awaiting Shipment", ship_date:null, retail_eur:60.2, margin_pct:74.9 },
  { ref:5, color:"NEGRO DESGASTADO",xs:0,s:23, m:27, l:27, xl:23, xxl:0, total:100, unit_cost:15.1, total_cost:1510, status:"Awaiting Shipment", ship_date:null, retail_eur:60.2, margin_pct:74.9 },
  { ref:6, color:"BLUE",  xs:0, s:23, m:27, l:27, xl:23, xxl:0, total:100, unit_cost:25.0, total_cost:2500, status:"Awaiting Shipment", ship_date:null, retail_eur:78.7, margin_pct:70.6 },
  { ref:7, color:"GREEN", xs:0, s:23, m:27, l:27, xl:23, xxl:0, total:100, unit_cost:23.0, total_cost:2300, status:"Awaiting Shipment", ship_date:null, retail_eur:78.7, margin_pct:70.8 },
  { ref:8, color:"B & R", xs:0, s:23, m:27, l:27, xl:23, xxl:0, total:100, unit_cost:23.0, total_cost:2300, status:"Awaiting Shipment", ship_date:null, retail_eur:87.9, margin_pct:73.8 },
  { ref:9, color:"B & R", xs:0, s:23, m:27, l:27, xl:23, xxl:0, total:100, unit_cost:23.0, total_cost:2300, status:"Awaiting Shipment", ship_date:null, retail_eur:78.7, margin_pct:70.8 },
  { ref:10,color:"NAVY",  xs:0, s:23, m:27, l:27, xl:23, xxl:0, total:100, unit_cost:14.0, total_cost:1400, status:"Awaiting Shipment", ship_date:null, retail_eur:60.2, margin_pct:76.8 },
  { ref:10,color:"CREMA", xs:0, s:23, m:27, l:27, xl:23, xxl:0, total:100, unit_cost:14.0, total_cost:1400, status:"Awaiting Shipment", ship_date:null, retail_eur:60.2, margin_pct:76.8 },
  { ref:10,color:"BLACK", xs:0, s:23, m:27, l:27, xl:23, xxl:0, total:100, unit_cost:14.0, total_cost:1400, status:"Awaiting Shipment", ship_date:null, retail_eur:60.2, margin_pct:76.8 },
  { ref:10,color:"RED ORANGE",xs:0,s:23,m:27, l:27, xl:23, xxl:0, total:100, unit_cost:14.0, total_cost:1400, status:"Awaiting Shipment", ship_date:null, retail_eur:60.2, margin_pct:76.8 },
  { ref:11,color:"CREMA", xs:0, s:15, m:25, l:25, xl:15, xxl:0, total:80,  unit_cost:35.8, total_cost:2864, status:"Awaiting Shipment", ship_date:null, retail_eur:111.1,margin_pct:67.8 },
  { ref:11,color:"NAVY",  xs:0, s:15, m:25, l:25, xl:15, xxl:0, total:80,  unit_cost:35.8, total_cost:2864, status:"Awaiting Shipment", ship_date:null, retail_eur:111.1,margin_pct:67.8 },
];

// ─── INVENTORY (from workbook — all 2121 rows, awaiting shipment baseline) ────
export const inventory: InventoryRow[] = [
  { order:2121, ref:"1",  product:"Classic Tee",    color:"Navy",           unit_cost:12.5, retail:140, ordered:100, order_date:null, ship_date:null, received:0, pr_store:0, web:0, madrid:0, total_sold:0, seeded:0, faulty:0, claim_status:null, in_stock:0, stock_pct:0, status:"Awaiting Shipment", revenue:0, cogs:0, gross_profit:0, seed_cost:0 },
  { order:2121, ref:"1",  product:"Classic Tee",    color:"Gray",           unit_cost:12.5, retail:140, ordered:100, order_date:null, ship_date:null, received:0, pr_store:0, web:0, madrid:0, total_sold:0, seeded:0, faulty:0, claim_status:null, in_stock:0, stock_pct:0, status:"Awaiting Shipment", revenue:0, cogs:0, gross_profit:0, seed_cost:0 },
  { order:2121, ref:"2",  product:"Essential Polo", color:"Black",          unit_cost:14.0, retail:120, ordered:100, order_date:null, ship_date:null, received:0, pr_store:0, web:0, madrid:0, total_sold:0, seeded:0, faulty:0, claim_status:null, in_stock:0, stock_pct:0, status:"Awaiting Shipment", revenue:0, cogs:0, gross_profit:0, seed_cost:0 },
  { order:2121, ref:"2",  product:"Essential Polo", color:"Gray",           unit_cost:14.0, retail:120, ordered:100, order_date:null, ship_date:null, received:0, pr_store:0, web:0, madrid:0, total_sold:0, seeded:0, faulty:0, claim_status:null, in_stock:0, stock_pct:0, status:"Awaiting Shipment", revenue:0, cogs:0, gross_profit:0, seed_cost:0 },
  { order:2121, ref:"2",  product:"Essential Polo", color:"Navy",           unit_cost:14.0, retail:120, ordered:100, order_date:null, ship_date:null, received:0, pr_store:0, web:0, madrid:0, total_sold:0, seeded:0, faulty:0, claim_status:null, in_stock:0, stock_pct:0, status:"Awaiting Shipment", revenue:0, cogs:0, gross_profit:0, seed_cost:0 },
  { order:2121, ref:"3",  product:"Utility Jacket", color:"Olive",          unit_cost:38.0, retail:200, ordered:100, order_date:null, ship_date:null, received:0, pr_store:0, web:0, madrid:0, total_sold:0, seeded:0, faulty:0, claim_status:null, in_stock:0, stock_pct:0, status:"Awaiting Shipment", revenue:0, cogs:0, gross_profit:0, seed_cost:0 },
  { order:2121, ref:"3",  product:"Utility Jacket", color:"Black",          unit_cost:38.0, retail:200, ordered:100, order_date:null, ship_date:null, received:0, pr_store:0, web:0, madrid:0, total_sold:0, seeded:0, faulty:0, claim_status:null, in_stock:0, stock_pct:0, status:"Awaiting Shipment", revenue:0, cogs:0, gross_profit:0, seed_cost:0 },
  { order:2121, ref:"4",  product:"Knit Sweater",   color:"Cream",          unit_cost:28.5, retail:160, ordered:100, order_date:null, ship_date:null, received:0, pr_store:0, web:0, madrid:0, total_sold:0, seeded:0, faulty:0, claim_status:null, in_stock:0, stock_pct:0, status:"Awaiting Shipment", revenue:0, cogs:0, gross_profit:0, seed_cost:0 },
  { order:2121, ref:"4",  product:"Knit Sweater",   color:"Navy",           unit_cost:28.5, retail:160, ordered:100, order_date:null, ship_date:null, received:0, pr_store:0, web:0, madrid:0, total_sold:0, seeded:0, faulty:0, claim_status:null, in_stock:0, stock_pct:0, status:"Awaiting Shipment", revenue:0, cogs:0, gross_profit:0, seed_cost:0 },
  // ORDER 2120
  { order:2120, ref:"5",  product:"Frsh. Embroidery Tee",       color:"White",           unit_cost:15.1, retail:65,  ordered:100, order_date:null, ship_date:null, received:0, pr_store:0, web:0, madrid:0, total_sold:0, seeded:0, faulty:0, claim_status:null, in_stock:0, stock_pct:0, status:"Awaiting Shipment", revenue:0, cogs:0, gross_profit:0, seed_cost:0 },
  { order:2120, ref:"5a", product:"Frsh. Embroidery Tee Fade",  color:"Navy Desgastado", unit_cost:15.1, retail:65,  ordered:100, order_date:null, ship_date:null, received:0, pr_store:0, web:0, madrid:0, total_sold:0, seeded:0, faulty:0, claim_status:null, in_stock:0, stock_pct:0, status:"Awaiting Shipment", revenue:0, cogs:0, gross_profit:0, seed_cost:0 },
  { order:2120, ref:"5a", product:"Frsh. Embroidery Tee Fade",  color:"Plomo Desgastado",unit_cost:15.1, retail:65,  ordered:100, order_date:null, ship_date:null, received:0, pr_store:0, web:0, madrid:0, total_sold:0, seeded:0, faulty:0, claim_status:null, in_stock:0, stock_pct:0, status:"Awaiting Shipment", revenue:0, cogs:0, gross_profit:0, seed_cost:0 },
  { order:2120, ref:"5a", product:"Frsh. Embroidery Tee Fade",  color:"Negro Desgastado",unit_cost:15.1, retail:65,  ordered:100, order_date:null, ship_date:null, received:0, pr_store:0, web:0, madrid:0, total_sold:0, seeded:0, faulty:0, claim_status:null, in_stock:0, stock_pct:0, status:"Awaiting Shipment", revenue:0, cogs:0, gross_profit:0, seed_cost:0 },
  { order:2120, ref:"5b", product:"FRSHCO Bordado Jersey",       color:"Blue",            unit_cost:25.0, retail:85,  ordered:100, order_date:null, ship_date:null, received:0, pr_store:0, web:0, madrid:0, total_sold:0, seeded:0, faulty:0, claim_status:null, in_stock:0, stock_pct:0, status:"Awaiting Shipment", revenue:0, cogs:0, gross_profit:0, seed_cost:0 },
  { order:2120, ref:"6",  product:"FrshCo Checkerboard Jersey",  color:"Green",           unit_cost:23.0, retail:85,  ordered:100, order_date:null, ship_date:null, received:0, pr_store:0, web:0, madrid:0, total_sold:0, seeded:0, faulty:0, claim_status:null, in_stock:0, stock_pct:0, status:"Awaiting Shipment", revenue:0, cogs:0, gross_profit:0, seed_cost:0 },
  { order:2120, ref:"7",  product:"FRSHCO Football Tee",         color:"B & R",           unit_cost:23.0, retail:95,  ordered:100, order_date:null, ship_date:null, received:0, pr_store:0, web:0, madrid:0, total_sold:0, seeded:0, faulty:0, claim_status:null, in_stock:0, stock_pct:0, status:"Awaiting Shipment", revenue:0, cogs:0, gross_profit:0, seed_cost:0 },
  { order:2120, ref:"8",  product:"FRSHCO Football Polo",        color:"B & R",           unit_cost:23.0, retail:85,  ordered:100, order_date:null, ship_date:null, received:0, pr_store:0, web:0, madrid:0, total_sold:0, seeded:0, faulty:0, claim_status:null, in_stock:0, stock_pct:0, status:"Awaiting Shipment", revenue:0, cogs:0, gross_profit:0, seed_cost:0 },
  { order:2120, ref:"9",  product:"Frsh Co Heart Tee",           color:"Navy",            unit_cost:14.0, retail:65,  ordered:100, order_date:null, ship_date:null, received:0, pr_store:0, web:0, madrid:0, total_sold:0, seeded:0, faulty:0, claim_status:null, in_stock:0, stock_pct:0, status:"Awaiting Shipment", revenue:0, cogs:0, gross_profit:0, seed_cost:0 },
  { order:2120, ref:"9",  product:"Frsh Co Heart Tee",           color:"Crema",           unit_cost:14.0, retail:65,  ordered:100, order_date:null, ship_date:null, received:0, pr_store:0, web:0, madrid:0, total_sold:0, seeded:0, faulty:0, claim_status:null, in_stock:0, stock_pct:0, status:"Awaiting Shipment", revenue:0, cogs:0, gross_profit:0, seed_cost:0 },
  { order:2120, ref:"10", product:"Frsh Co Heart Tee",           color:"Black",           unit_cost:14.0, retail:65,  ordered:100, order_date:null, ship_date:null, received:0, pr_store:0, web:0, madrid:0, total_sold:0, seeded:0, faulty:0, claim_status:null, in_stock:0, stock_pct:0, status:"Awaiting Shipment", revenue:0, cogs:0, gross_profit:0, seed_cost:0 },
  { order:2120, ref:"10", product:"Frsh Co Heart Tee",           color:"Red Orange",      unit_cost:14.0, retail:65,  ordered:100, order_date:null, ship_date:null, received:0, pr_store:0, web:0, madrid:0, total_sold:0, seeded:0, faulty:0, claim_status:null, in_stock:0, stock_pct:0, status:"Awaiting Shipment", revenue:0, cogs:0, gross_profit:0, seed_cost:0 },
  { order:2120, ref:"11", product:"Fresh Regular Hoodie",        color:"Crema",           unit_cost:35.8, retail:120, ordered:80,  order_date:null, ship_date:null, received:0, pr_store:0, web:0, madrid:0, total_sold:0, seeded:0, faulty:0, claim_status:null, in_stock:0, stock_pct:0, status:"Awaiting Shipment", revenue:0, cogs:0, gross_profit:0, seed_cost:0 },
  { order:2120, ref:"11", product:"Fresh Regular Hoodie",        color:"Navy",            unit_cost:35.8, retail:120, ordered:80,  order_date:null, ship_date:null, received:0, pr_store:0, web:0, madrid:0, total_sold:0, seeded:0, faulty:0, claim_status:null, in_stock:0, stock_pct:0, status:"Awaiting Shipment", revenue:0, cogs:0, gross_profit:0, seed_cost:0 },
];

// ─── COMPUTED STATS ───────────────────────────────────────────────────────────
export const stats = {
  totalOrdered:    inventory.reduce((s, r) => s + r.ordered, 0),
  totalReceived:   inventory.reduce((s, r) => s + r.received, 0),
  totalSold:       inventory.reduce((s, r) => s + r.total_sold, 0),
  totalInStock:    inventory.reduce((s, r) => s + r.in_stock, 0),
  totalSeeded:     inventory.reduce((s, r) => s + r.seeded, 0),
  totalFaulty:     inventory.reduce((s, r) => s + r.faulty, 0),
  totalRevenue:    inventory.reduce((s, r) => s + r.revenue, 0),
  totalCOGS:       inventory.reduce((s, r) => s + r.cogs, 0),
  totalGrossProfit:inventory.reduce((s, r) => s + r.gross_profit, 0),
  totalCost:       sizeMatrix.reduce((s, r) => s + (r.total_cost || 0), 0),
  totalRetailPotential: sizeMatrix.reduce((s, r) => s + r.total * (r.retail_eur || 0), 0),
  numProducts:     products.length,
  numColorVariants:sizeMatrix.length,
  fillRate:        0,
  sellThroughRate: 0,
  faultyRate:      0,
  avgMargin:       products.reduce((s, p) => s + p.margin_pct, 0) / products.length,
};

// ─── CHANNEL BREAKDOWN ────────────────────────────────────────────────────────
export const channels = [
  { name: "PR Store",     key: "pr_store" as const,  color: "#00D4FF" },
  { name: "Web Store",    key: "web" as const,        color: "#39FF14" },
  { name: "Madrid Store", key: "madrid" as const,     color: "#BF5FFF" },
];

// ─── NEON COLOR PALETTE ───────────────────────────────────────────────────────
export const NEON = {
  blue:   "#00D4FF",
  green:  "#39FF14",
  pink:   "#FF2D78",
  yellow: "#FFE600",
  purple: "#BF5FFF",
  orange: "#FF6B1A",
  white:  "#F0F4FF",
};

export const categoryColors: Record<string, string> = {
  "Tops":      NEON.blue,
  "Outerwear": NEON.purple,
  "Knitwear":  NEON.green,
};

export const statusColors: Record<string, { bg: string; text: string }> = {
  "In Production":     { bg: "rgba(0,212,255,0.12)",   text: "#00D4FF" },
  "Ordered":           { bg: "rgba(57,255,20,0.12)",   text: "#39FF14" },
  "Delivered":         { bg: "rgba(57,255,20,0.18)",   text: "#39FF14" },
  "✓ Delivered":       { bg: "rgba(57,255,20,0.18)",   text: "#39FF14" },
  "↻ In Transit":      { bg: "rgba(0,212,255,0.12)",   text: "#00D4FF" },
  "⚙ Production":      { bg: "rgba(0,212,255,0.12)",   text: "#00D4FF" },
  "Pending":           { bg: "rgba(255,230,0,0.12)",   text: "#FFE600" },
  "Awaiting Shipment": { bg: "rgba(255,230,0,0.12)",   text: "#FFE600" },
  "✓ OK":              { bg: "rgba(57,255,20,0.12)",   text: "#39FF14" },
  "⚠ REORDER":         { bg: "rgba(255,107,26,0.15)",  text: "#FF6B1A" },
  "OUT OF STOCK":      { bg: "rgba(255,45,120,0.15)",  text: "#FF2D78" },
  "Pre-Launch":        { bg: "rgba(191,95,255,0.12)",  text: "#BF5FFF" },
  "Active":            { bg: "rgba(57,255,20,0.12)",   text: "#39FF14" },
};

// ─── API INTEGRATION HOOKS (ready to wire to real endpoints) ─────────────────
export interface ApiIntegration {
  id: string;
  name: string;
  type: "pos" | "inventory" | "ecommerce" | "erp";
  status: "connected" | "disconnected" | "pending";
  description: string;
  apiKeyPlaceholder: string;
  docsUrl: string;
  logoColor: string;
}

export const apiIntegrations: ApiIntegration[] = [
  {
    id: "shopify",
    name: "Shopify",
    type: "ecommerce",
    status: "disconnected",
    description: "Sync web store sales, inventory, and product data in real time.",
    apiKeyPlaceholder: "shpat_xxxxxxxxxxxxxxxxxxxx",
    docsUrl: "https://shopify.dev/docs/api",
    logoColor: "#96BF48",
  },
  {
    id: "square",
    name: "Square POS",
    type: "pos",
    status: "disconnected",
    description: "Pull PR Store and Madrid Store sales directly from Square terminals.",
    apiKeyPlaceholder: "sq0atp-xxxxxxxxxxxxxxxxxxxx",
    docsUrl: "https://developer.squareup.com/docs",
    logoColor: "#00D4FF",
  },
  {
    id: "lightspeed",
    name: "Lightspeed Retail",
    type: "pos",
    status: "disconnected",
    description: "Connect Lightspeed POS for multi-location inventory and sales sync.",
    apiKeyPlaceholder: "ls_xxxxxxxxxxxxxxxxxxxxxxxx",
    docsUrl: "https://developers.lightspeedhq.com",
    logoColor: "#FF6B1A",
  },
  {
    id: "cin7",
    name: "Cin7 / DEAR",
    type: "inventory",
    status: "disconnected",
    description: "Full inventory management, purchase orders, and supplier sync.",
    apiKeyPlaceholder: "cin7_xxxxxxxxxxxxxxxxxxxxxxxx",
    docsUrl: "https://dear.systems/api",
    logoColor: "#BF5FFF",
  },
  {
    id: "tradegecko",
    name: "QuickBooks Commerce",
    type: "inventory",
    status: "disconnected",
    description: "Order management, B2B portal, and inventory across all channels.",
    apiKeyPlaceholder: "qbc_xxxxxxxxxxxxxxxxxxxxxxxx",
    docsUrl: "https://developer.intuit.com",
    logoColor: "#39FF14",
  },
  {
    id: "woocommerce",
    name: "WooCommerce",
    type: "ecommerce",
    status: "disconnected",
    description: "Sync WooCommerce web store orders and product catalog.",
    apiKeyPlaceholder: "ck_xxxxxxxxxxxxxxxxxxxx",
    docsUrl: "https://woocommerce.github.io/woocommerce-rest-api-docs",
    logoColor: "#FF2D78",
  },
];
