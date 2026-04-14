// FRSH CO — Order 2121 · 2026 Production Data
// Design: Clean-Room Operations — Space Grotesk + Inter + IBM Plex Mono
// Teal (#0E4D4D) primary, Coral (#E8533A) accent

export const meta = {
  title: "FRSH CO — ORDER 2121",
  subtitle: "2026 Production Overview",
  season: "SS26 / FW26",
  generated: "2026-04-13",
};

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
  xs: number;
  s: number;
  m: number;
  l: number;
  xl: number;
  xxl: number;
  total: number;
  unit_cost: number | null;
  total_cost: number | null;
  status: string | null;
  ship_date: string | null;
}

export interface InventoryItem {
  sku: string;
  product: string;
  color: string;
  qty_ordered: number;
  qty_received: number;
  qty_sold: number;
  qty_reserved: number;
  qty_in_stock: number;
  reorder_point: number;
  reorder_qty: number;
  status: string | null;
  stock_value: number | null;
}

export interface Order {
  po_number: string;
  order_date: string;
  supplier: string;
  sku: string;
  product: string;
  qty: number;
  unit_cost: number;
  order_total: number;
  eta: string;
  received_date: string | null;
  status: string;
  days_to_ship: number | null;
  priority: string;
}

export const products: Product[] = [
  { sku: "FRSH-001-NVY", name: "Classic Tee — REF 1", category: "Tops", color: "Navy", material: "100% Cotton", unit_cost: 12.5, retail_price: 34.99, margin_pct: 64.3, season: "SS26", launch_date: "2026-03-15", lifecycle: "Active", notes: "Core collection piece" },
  { sku: "FRSH-001-GRY", name: "Classic Tee — REF 1", category: "Tops", color: "Gray", material: "100% Cotton", unit_cost: 12.5, retail_price: 34.99, margin_pct: 64.3, season: "SS26", launch_date: "2026-03-15", lifecycle: "Active", notes: "Core collection piece" },
  { sku: "FRSH-002-BLK", name: "Essential Polo — REF 2", category: "Tops", color: "Black", material: "Pique Cotton", unit_cost: 14.0, retail_price: 44.99, margin_pct: 68.9, season: "SS26", launch_date: "2026-04-01", lifecycle: "Active", notes: "Premium line" },
  { sku: "FRSH-002-GRY", name: "Essential Polo — REF 2", category: "Tops", color: "Gray", material: "Pique Cotton", unit_cost: 14.0, retail_price: 44.99, margin_pct: 68.9, season: "SS26", launch_date: "2026-04-01", lifecycle: "Active", notes: "Premium line" },
  { sku: "FRSH-002-NVY", name: "Essential Polo — REF 2", category: "Tops", color: "Navy", material: "Pique Cotton", unit_cost: 14.0, retail_price: 44.99, margin_pct: 68.9, season: "SS26", launch_date: "2026-04-15", lifecycle: "Pre-Launch", notes: "Premium line" },
  { sku: "FRSH-003-BRN", name: "Heritage Jacket — REF 3", category: "Outerwear", color: "Brown", material: "Waxed Cotton", unit_cost: 16.75, retail_price: 79.99, margin_pct: 79.1, season: "FW26", launch_date: "2026-05-01", lifecycle: "Pre-Launch", notes: "Key FW item" },
  { sku: "FRSH-003-OLV", name: "Heritage Jacket — REF 3", category: "Outerwear", color: "Olive", material: "Waxed Cotton", unit_cost: 16.75, retail_price: 79.99, margin_pct: 79.1, season: "FW26", launch_date: "2026-05-01", lifecycle: "Pre-Launch", notes: "Key FW item" },
  { sku: "FRSH-004-CRM", name: "Weekend Hoodie — REF 4", category: "Knitwear", color: "Cream", material: "French Terry", unit_cost: 11.25, retail_price: 54.99, margin_pct: 79.5, season: "SS26", launch_date: "2026-03-20", lifecycle: "Active", notes: "Best seller potential" },
  { sku: "FRSH-004-GRY", name: "Weekend Hoodie — REF 4", category: "Knitwear", color: "Grey", material: "French Terry", unit_cost: 11.25, retail_price: 54.99, margin_pct: 79.5, season: "SS26", launch_date: "2026-03-20", lifecycle: "Active", notes: "Best seller potential" },
];

export const sizeMatrix: SizeRow[] = [
  { ref: 1, color: "NAVY", xs: 0, s: 23, m: 27, l: 27, xl: 23, xxl: 0, total: 100, unit_cost: 12.5, total_cost: 1250, status: "In Production", ship_date: "2026-03-15" },
  { ref: 1, color: "GRAY", xs: 0, s: 23, m: 27, l: 27, xl: 23, xxl: 0, total: 100, unit_cost: 12.5, total_cost: 1250, status: "In Production", ship_date: "2026-03-15" },
  { ref: 2, color: "BLACK", xs: 0, s: 23, m: 27, l: 27, xl: 23, xxl: 0, total: 100, unit_cost: 14.0, total_cost: 1400, status: "Ordered", ship_date: "2026-04-01" },
  { ref: 2, color: "GRAY", xs: 0, s: 23, m: 27, l: 27, xl: 23, xxl: 0, total: 100, unit_cost: 14.0, total_cost: 1400, status: "Ordered", ship_date: "2026-04-01" },
  { ref: 2, color: "NAVY", xs: 0, s: 23, m: 27, l: 27, xl: 23, xxl: 0, total: 100, unit_cost: 14.0, total_cost: 1400, status: "Ordered", ship_date: "2026-04-15" },
  { ref: 3, color: "BROWN", xs: 0, s: 23, m: 27, l: 27, xl: 23, xxl: 0, total: 100, unit_cost: 16.75, total_cost: 1675, status: "Pending", ship_date: "2026-05-01" },
  { ref: 3, color: "OLIVE", xs: 0, s: 23, m: 27, l: 27, xl: 23, xxl: 0, total: 100, unit_cost: 16.75, total_cost: 1675, status: "Pending", ship_date: "2026-05-01" },
  { ref: 4, color: "CREAM", xs: 0, s: 23, m: 27, l: 27, xl: 23, xxl: 0, total: 100, unit_cost: 11.25, total_cost: 1125, status: "Delivered", ship_date: "2026-03-20" },
  { ref: 4, color: "GREY", xs: 0, s: 23, m: 27, l: 27, xl: 23, xxl: 0, total: 100, unit_cost: 11.25, total_cost: 1125, status: "Delivered", ship_date: "2026-03-20" },
];

export const inventory: InventoryItem[] = [
  { sku: "FRSH-001-NVY", product: "Classic Tee — REF 1", color: "Navy", qty_ordered: 100, qty_received: 100, qty_sold: 45, qty_reserved: 2, qty_in_stock: 53, reorder_point: 20, reorder_qty: 50, status: "✓ OK", stock_value: 662.5 },
  { sku: "FRSH-001-GRY", product: "Classic Tee — REF 1", color: "Gray", qty_ordered: 100, qty_received: 100, qty_sold: 38, qty_reserved: 1, qty_in_stock: 61, reorder_point: 20, reorder_qty: 50, status: "✓ OK", stock_value: 762.5 },
  { sku: "FRSH-002-BLK", product: "Essential Polo — REF 2", color: "Black", qty_ordered: 100, qty_received: 100, qty_sold: 22, qty_reserved: 1, qty_in_stock: 77, reorder_point: 20, reorder_qty: 50, status: "✓ OK", stock_value: 1078.0 },
  { sku: "FRSH-002-GRY", product: "Essential Polo — REF 2", color: "Gray", qty_ordered: 100, qty_received: 80, qty_sold: 22, qty_reserved: 1, qty_in_stock: 57, reorder_point: 20, reorder_qty: 50, status: "✓ OK", stock_value: 798.0 },
  { sku: "FRSH-002-NVY", product: "Essential Polo — REF 2", color: "Navy", qty_ordered: 100, qty_received: 0, qty_sold: 0, qty_reserved: 0, qty_in_stock: 0, reorder_point: 20, reorder_qty: 50, status: "OUT OF STOCK", stock_value: 0 },
  { sku: "FRSH-003-BRN", product: "Heritage Jacket — REF 3", color: "Brown", qty_ordered: 100, qty_received: 0, qty_sold: 0, qty_reserved: 0, qty_in_stock: 0, reorder_point: 15, reorder_qty: 40, status: "OUT OF STOCK", stock_value: 0 },
  { sku: "FRSH-003-OLV", product: "Heritage Jacket — REF 3", color: "Olive", qty_ordered: 100, qty_received: 0, qty_sold: 0, qty_reserved: 0, qty_in_stock: 0, reorder_point: 15, reorder_qty: 40, status: "OUT OF STOCK", stock_value: 0 },
  { sku: "FRSH-004-CRM", product: "Weekend Hoodie — REF 4", color: "Cream", qty_ordered: 100, qty_received: 100, qty_sold: 55, qty_reserved: 3, qty_in_stock: 42, reorder_point: 20, reorder_qty: 50, status: "⚠ REORDER", stock_value: 472.5 },
  { sku: "FRSH-004-GRY", product: "Weekend Hoodie — REF 4", color: "Grey", qty_ordered: 100, qty_received: 100, qty_sold: 68, qty_reserved: 0, qty_in_stock: 32, reorder_point: 20, reorder_qty: 50, status: "⚠ REORDER", stock_value: 360.0 },
];

export const orders: Order[] = [
  { po_number: "PO-2121-001", order_date: "2026-01-10", supplier: "Textile Works Ltd", sku: "FRSH-001-NVY", product: "Classic Tee — Navy", qty: 100, unit_cost: 12.5, order_total: 1250, eta: "2026-03-01", received_date: "2026-02-25", status: "✓ Delivered", days_to_ship: 46, priority: "Normal" },
  { po_number: "PO-2121-002", order_date: "2026-01-10", supplier: "Textile Works Ltd", sku: "FRSH-001-GRY", product: "Classic Tee — Gray", qty: 100, unit_cost: 12.5, order_total: 1250, eta: "2026-03-01", received_date: "2026-02-28", status: "✓ Delivered", days_to_ship: 49, priority: "Normal" },
  { po_number: "PO-2121-003", order_date: "2026-01-15", supplier: "Premium Mills Co", sku: "FRSH-002-BLK", product: "Essential Polo — Black", qty: 100, unit_cost: 14.0, order_total: 1400, eta: "2026-03-20", received_date: "2026-03-15", status: "✓ Delivered", days_to_ship: 59, priority: "Normal" },
  { po_number: "PO-2121-004", order_date: "2026-01-15", supplier: "Premium Mills Co", sku: "FRSH-002-GRY", product: "Essential Polo — Gray", qty: 100, unit_cost: 14.0, order_total: 1400, eta: "2026-03-20", received_date: "2026-03-18", status: "✓ Delivered", days_to_ship: 62, priority: "Normal" },
  { po_number: "PO-2121-005", order_date: "2026-02-01", supplier: "Premium Mills Co", sku: "FRSH-002-NVY", product: "Essential Polo — Navy", qty: 100, unit_cost: 14.0, order_total: 1400, eta: "2026-04-15", received_date: null, status: "↻ In Transit", days_to_ship: null, priority: "High" },
  { po_number: "PO-2121-006", order_date: "2026-02-10", supplier: "Heritage Fabrics Inc", sku: "FRSH-003-BRN", product: "Heritage Jacket — Brown", qty: 100, unit_cost: 16.75, order_total: 1675, eta: "2026-05-01", received_date: null, status: "⚙ Production", days_to_ship: null, priority: "Normal" },
  { po_number: "PO-2121-007", order_date: "2026-02-10", supplier: "Heritage Fabrics Inc", sku: "FRSH-003-OLV", product: "Heritage Jacket — Olive", qty: 100, unit_cost: 16.75, order_total: 1675, eta: "2026-05-01", received_date: null, status: "⚙ Production", days_to_ship: null, priority: "Normal" },
  { po_number: "PO-2121-008", order_date: "2026-01-05", supplier: "SoftKnit Suppliers", sku: "FRSH-004-CRM", product: "Weekend Hoodie — Cream", qty: 100, unit_cost: 11.25, order_total: 1125, eta: "2026-03-01", received_date: "2026-02-20", status: "✓ Delivered", days_to_ship: 46, priority: "Normal" },
  { po_number: "PO-2121-009", order_date: "2026-01-05", supplier: "SoftKnit Suppliers", sku: "FRSH-004-GRY", product: "Weekend Hoodie — Grey", qty: 100, unit_cost: 11.25, order_total: 1125, eta: "2026-03-01", received_date: "2026-02-22", status: "✓ Delivered", days_to_ship: 48, priority: "Normal" },
];

// Derived stats
export const stats = {
  totalUnits: sizeMatrix.reduce((s, r) => s + r.total, 0),
  totalSKUs: products.length,
  totalOrderValue: orders.reduce((s, o) => s + o.order_total, 0),
  totalInStock: inventory.reduce((s, i) => s + i.qty_in_stock, 0),
  deliveredPOs: orders.filter(o => o.status.includes("Delivered")).length,
  inTransitPOs: orders.filter(o => o.status.includes("Transit")).length,
  inProductionPOs: orders.filter(o => o.status.includes("Production")).length,
  skusNeedingReorder: inventory.filter(i => i.status && (i.status.includes("REORDER") || i.status.includes("OUT"))).length,
  avgMargin: products.reduce((s, p) => s + p.margin_pct, 0) / products.length,
  fillRate: inventory.reduce((s, i) => s + i.qty_received, 0) / inventory.reduce((s, i) => s + i.qty_ordered, 0),
  totalStockValue: inventory.reduce((s, i) => s + (i.stock_value || 0), 0),
};

export const categoryColors: Record<string, string> = {
  "Tops": "#0E4D4D",
  "Outerwear": "#7C3D2E",
  "Knitwear": "#4A6741",
};

export const statusColors: Record<string, { bg: string; text: string }> = {
  "✓ Delivered": { bg: "#D1FAE5", text: "#065F46" },
  "↻ In Transit": { bg: "#DBEAFE", text: "#1E40AF" },
  "⚙ Production": { bg: "#FEF3C7", text: "#92400E" },
  "✓ OK": { bg: "#D1FAE5", text: "#065F46" },
  "⚠ REORDER": { bg: "#FEF3C7", text: "#92400E" },
  "OUT OF STOCK": { bg: "#FEE2E2", text: "#991B1B" },
  "In Production": { bg: "#FEF3C7", text: "#92400E" },
  "Ordered": { bg: "#DBEAFE", text: "#1E40AF" },
  "Delivered": { bg: "#D1FAE5", text: "#065F46" },
  "Pending": { bg: "#F3F4F6", text: "#374151" },
};
