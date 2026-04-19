// DEMO / SEED DATA
// Originally sourced from FRSHORDER2121Optimized04142026.xlsx.
// This is NOT production data — it is seed data that exercises the dashboard.
//
// Authoritative pricing decision: when the workbook had conflicting values
// (e.g. products[].retail_price vs sizeMatrix[].retail_eur), we keep the
// per-SKU USD retail_price from products[]. SizeMatrix now carries only
// quantity/status information; currency data is computed by joining to
// Product via `ref`.
//
// Known limitations:
//  - Order 2120 uses string refs like "5a", "5b". These do not `Number(..)`
//    to a product ref, so they contribute to size/quantity stats only —
//    not to revenue/COGS. This is fine for demo because all 2120 rows have
//    zero received/sold units (they are awaiting shipment).

import type { Product, SizeRow, InventoryRow, ShopifyOrder } from "@shared/schemas";

// ─── PRODUCTS ────────────────────────────────────────────────────────────────
export const DEMO_PRODUCTS: Product[] = [
  // REF 1 — Classic Tee (SS26)
  { sku: "FRSH-001-NVY", ref: 1, name: "Classic Tee", category: "Tops", color: "Navy", material: "100% Cotton", unit_cost_eur: 12.5, retail_price_usd: 34.99, season: "SS26", launch_date: "2026-03-15", lifecycle: "Active",     notes: "Core collection piece" },
  { sku: "FRSH-001-GRY", ref: 1, name: "Classic Tee", category: "Tops", color: "Gray", material: "100% Cotton", unit_cost_eur: 12.5, retail_price_usd: 34.99, season: "SS26", launch_date: "2026-03-15", lifecycle: "Active",     notes: "Core collection piece" },

  // REF 2 — Essential Polo (SS26)
  { sku: "FRSH-002-BLK", ref: 2, name: "Essential Polo", category: "Tops", color: "Black", material: "Pique Cotton", unit_cost_eur: 14.0, retail_price_usd: 44.99, season: "SS26", launch_date: "2026-04-01", lifecycle: "Active",     notes: "Premium line" },
  { sku: "FRSH-002-GRY", ref: 2, name: "Essential Polo", category: "Tops", color: "Gray",  material: "Pique Cotton", unit_cost_eur: 14.0, retail_price_usd: 44.99, season: "SS26", launch_date: "2026-04-01", lifecycle: "Active",     notes: "Premium line" },
  { sku: "FRSH-002-NVY", ref: 2, name: "Essential Polo", category: "Tops", color: "Navy",  material: "Pique Cotton", unit_cost_eur: 14.0, retail_price_usd: 44.99, season: "SS26", launch_date: "2026-04-15", lifecycle: "Pre-Launch", notes: "Premium line" },

  // REF 3 — Utility Jacket (FW26)
  { sku: "FRSH-003-OLV", ref: 3, name: "Utility Jacket", category: "Outerwear", color: "Olive", material: "Ripstop Nylon", unit_cost_eur: 38.0, retail_price_usd: 129.99, season: "FW26", launch_date: "2026-09-01", lifecycle: "Pre-Launch", notes: "FW26 hero piece" },
  { sku: "FRSH-003-BLK", ref: 3, name: "Utility Jacket", category: "Outerwear", color: "Black", material: "Ripstop Nylon", unit_cost_eur: 38.0, retail_price_usd: 129.99, season: "FW26", launch_date: "2026-09-01", lifecycle: "Pre-Launch", notes: "FW26 hero piece" },

  // REF 4 — Knit Sweater (FW26)
  { sku: "FRSH-004-CRM", ref: 4, name: "Knit Sweater", category: "Knitwear", color: "Cream", material: "Merino Wool", unit_cost_eur: 28.5, retail_price_usd: 89.99, season: "FW26", launch_date: "2026-10-01", lifecycle: "Pre-Launch", notes: "FW26 knitwear" },
  { sku: "FRSH-004-NVY", ref: 4, name: "Knit Sweater", category: "Knitwear", color: "Navy",  material: "Merino Wool", unit_cost_eur: 28.5, retail_price_usd: 89.99, season: "FW26", launch_date: "2026-10-01", lifecycle: "Pre-Launch", notes: "FW26 knitwear" },
  { sku: "FRSH-004-CAM", ref: 4, name: "Knit Sweater", category: "Knitwear", color: "Camel", material: "Merino Wool", unit_cost_eur: 28.5, retail_price_usd: 79.99, season: "FW26", launch_date: "2026-10-15", lifecycle: "Pre-Launch", notes: "FW26 knitwear — Camel colorway" },

  // REF 5 — Frsh Embroidery Tee (SS26) — was "ref 5/5a" in workbook
  { sku: "FRSH-005-WHT", ref: 5, name: "Frsh Embroidery Tee",      category: "Tops", color: "White",            material: "100% Cotton", unit_cost_eur: 15.1, retail_price_usd: 65.0,  season: "SS26", launch_date: "2026-05-01", lifecycle: "Pre-Launch", notes: "Embroidered logo" },
  { sku: "FRSH-005-NDG", ref: 5, name: "Frsh Embroidery Tee Fade", category: "Tops", color: "Navy Desgastado",  material: "100% Cotton", unit_cost_eur: 15.1, retail_price_usd: 65.0,  season: "SS26", launch_date: "2026-05-01", lifecycle: "Pre-Launch", notes: "Washed/faded Navy" },
  { sku: "FRSH-005-PDG", ref: 5, name: "Frsh Embroidery Tee Fade", category: "Tops", color: "Plomo Desgastado", material: "100% Cotton", unit_cost_eur: 15.1, retail_price_usd: 65.0,  season: "SS26", launch_date: "2026-05-01", lifecycle: "Pre-Launch", notes: "Washed/faded Grey" },
  { sku: "FRSH-005-NGD", ref: 5, name: "Frsh Embroidery Tee Fade", category: "Tops", color: "Negro Desgastado", material: "100% Cotton", unit_cost_eur: 15.1, retail_price_usd: 65.0,  season: "SS26", launch_date: "2026-05-01", lifecycle: "Pre-Launch", notes: "Washed/faded Black" },

  // REF 6 — Checkerboard Jersey (SS26)
  { sku: "FRSH-006-GRN", ref: 6, name: "FrshCo Checkerboard Jersey", category: "Tops", color: "Green", material: "Cotton Jersey", unit_cost_eur: 23.0, retail_price_usd: 85.0, season: "SS26", launch_date: "2026-05-15", lifecycle: "Pre-Launch", notes: "Printed checkerboard" },
  { sku: "FRSH-006-BLU", ref: 6, name: "FRSHCO Bordado Jersey",     category: "Tops", color: "Blue",  material: "Cotton Jersey", unit_cost_eur: 25.0, retail_price_usd: 85.0, season: "SS26", launch_date: "2026-05-15", lifecycle: "Pre-Launch", notes: "Embroidered logo" },
  { sku: "FRSH-006-BLK", ref: 6, name: "FrshCo Checkerboard Jersey", category: "Tops", color: "Black", material: "Cotton Jersey", unit_cost_eur: 23.0, retail_price_usd: 89.99, season: "SS26", launch_date: "2026-05-15", lifecycle: "Pre-Launch", notes: "Printed checkerboard — Black" },

  // REF 7 — FRSHCO Football Tee (SS26)
  { sku: "FRSH-007-BNR", ref: 7, name: "FRSHCO Football Tee", category: "Tops", color: "Blue & Red", material: "Cotton Jersey", unit_cost_eur: 23.0, retail_price_usd: 95.0, season: "SS26", launch_date: "2026-06-01", lifecycle: "Pre-Launch", notes: "Football-inspired graphic" },

  // REF 8 — FRSHCO Football Polo (SS26)
  { sku: "FRSH-008-BNR", ref: 8, name: "FRSHCO Football Polo", category: "Tops", color: "Blue & Red", material: "Pique Cotton", unit_cost_eur: 23.0, retail_price_usd: 85.0, season: "SS26", launch_date: "2026-06-01", lifecycle: "Pre-Launch", notes: "Matching football polo" },

  // REF 9 — Frsh Co Heart Tee (SS26)
  { sku: "FRSH-009-NVY", ref: 9, name: "Frsh Co Heart Tee", category: "Tops", color: "Navy",  material: "100% Cotton", unit_cost_eur: 14.0, retail_price_usd: 65.0, season: "SS26", launch_date: "2026-05-20", lifecycle: "Pre-Launch", notes: "Heart graphic" },
  { sku: "FRSH-009-CRM", ref: 9, name: "Frsh Co Heart Tee", category: "Tops", color: "Crema", material: "100% Cotton", unit_cost_eur: 14.0, retail_price_usd: 65.0, season: "SS26", launch_date: "2026-05-20", lifecycle: "Pre-Launch", notes: "Heart graphic" },

  // REF 10 — Frsh Co Heart Tee (additional colorways)
  { sku: "FRSH-010-BLK", ref: 10, name: "Frsh Co Heart Tee", category: "Tops", color: "Black",      material: "100% Cotton", unit_cost_eur: 14.0, retail_price_usd: 65.0, season: "SS26", launch_date: "2026-05-20", lifecycle: "Pre-Launch", notes: "Heart graphic" },
  { sku: "FRSH-010-RED", ref: 10, name: "Frsh Co Heart Tee", category: "Tops", color: "Red Orange", material: "100% Cotton", unit_cost_eur: 14.0, retail_price_usd: 65.0, season: "SS26", launch_date: "2026-05-20", lifecycle: "Pre-Launch", notes: "Heart graphic" },

  // REF 11 — Fresh Regular Hoodie (FW26)
  { sku: "FRSH-011-CRM", ref: 11, name: "Fresh Regular Hoodie", category: "Knitwear", color: "Crema", material: "Cotton Fleece", unit_cost_eur: 35.8, retail_price_usd: 120.0, season: "FW26", launch_date: "2026-09-15", lifecycle: "Pre-Launch", notes: "Heavyweight fleece" },
  { sku: "FRSH-011-NVY", ref: 11, name: "Fresh Regular Hoodie", category: "Knitwear", color: "Navy",  material: "Cotton Fleece", unit_cost_eur: 35.8, retail_price_usd: 120.0, season: "FW26", launch_date: "2026-09-15", lifecycle: "Pre-Launch", notes: "Heavyweight fleece" },
];

// ─── SIZE MATRIX ─────────────────────────────────────────────────────────────
// `total` is hand-computed here to match the SizeRow post-transform shape.
// At DataSource read time we also pipe through SizeRow.parse() for validation.
export const DEMO_SIZE_MATRIX: SizeRow[] = [
  { ref: 1, color: "NAVY",             xs: 0, s: 23, m: 27, l: 27, xl: 23, xxl: 0, total: 100, status: "In Production",    ship_date: "2026-03-15" },
  { ref: 1, color: "GRAY",             xs: 0, s: 23, m: 27, l: 27, xl: 23, xxl: 0, total: 100, status: "In Production",    ship_date: "2026-03-15" },
  { ref: 2, color: "BLACK",            xs: 0, s: 23, m: 27, l: 27, xl: 23, xxl: 0, total: 100, status: "Ordered",          ship_date: "2026-04-01" },
  { ref: 2, color: "GRAY",             xs: 0, s: 23, m: 27, l: 27, xl: 23, xxl: 0, total: 100, status: "Ordered",          ship_date: "2026-04-01" },
  { ref: 2, color: "NAVY",             xs: 0, s: 23, m: 27, l: 27, xl: 23, xxl: 0, total: 100, status: "Pending",          ship_date: "2026-04-15" },
  { ref: 3, color: "OLIVE",            xs: 0, s: 20, m: 30, l: 30, xl: 20, xxl: 0, total: 100, status: "Pending",          ship_date: "2026-09-01" },
  { ref: 3, color: "BLACK",            xs: 0, s: 20, m: 30, l: 30, xl: 20, xxl: 0, total: 100, status: "Pending",          ship_date: "2026-09-01" },
  { ref: 4, color: "CREAM",            xs: 0, s: 20, m: 30, l: 30, xl: 20, xxl: 0, total: 100, status: "Pending",          ship_date: "2026-10-01" },
  { ref: 4, color: "NAVY",             xs: 0, s: 20, m: 30, l: 30, xl: 20, xxl: 0, total: 100, status: "Pending",          ship_date: "2026-10-01" },
  { ref: 5, color: "WHITE",            xs: 0, s: 23, m: 27, l: 27, xl: 23, xxl: 0, total: 100, status: "Awaiting Shipment", ship_date: null },
  { ref: 5, color: "NAVY DESGASTADO",  xs: 0, s: 23, m: 27, l: 27, xl: 23, xxl: 0, total: 100, status: "Awaiting Shipment", ship_date: null },
  { ref: 5, color: "PLOMO DESGASTADO", xs: 0, s: 23, m: 27, l: 27, xl: 23, xxl: 0, total: 100, status: "Awaiting Shipment", ship_date: null },
  { ref: 5, color: "NEGRO DESGASTADO", xs: 0, s: 23, m: 27, l: 27, xl: 23, xxl: 0, total: 100, status: "Awaiting Shipment", ship_date: null },
  { ref: 6, color: "BLUE",             xs: 0, s: 23, m: 27, l: 27, xl: 23, xxl: 0, total: 100, status: "Awaiting Shipment", ship_date: null },
  { ref: 6, color: "GREEN",            xs: 0, s: 23, m: 27, l: 27, xl: 23, xxl: 0, total: 100, status: "Awaiting Shipment", ship_date: null },
  { ref: 7, color: "B & R",            xs: 0, s: 23, m: 27, l: 27, xl: 23, xxl: 0, total: 100, status: "Awaiting Shipment", ship_date: null },
  { ref: 8, color: "B & R",            xs: 0, s: 23, m: 27, l: 27, xl: 23, xxl: 0, total: 100, status: "Awaiting Shipment", ship_date: null },
  { ref: 9, color: "NAVY",             xs: 0, s: 23, m: 27, l: 27, xl: 23, xxl: 0, total: 100, status: "Awaiting Shipment", ship_date: null },
  { ref: 9, color: "CREMA",            xs: 0, s: 23, m: 27, l: 27, xl: 23, xxl: 0, total: 100, status: "Awaiting Shipment", ship_date: null },
  { ref: 10, color: "BLACK",           xs: 0, s: 23, m: 27, l: 27, xl: 23, xxl: 0, total: 100, status: "Awaiting Shipment", ship_date: null },
  { ref: 10, color: "RED ORANGE",      xs: 0, s: 23, m: 27, l: 27, xl: 23, xxl: 0, total: 100, status: "Awaiting Shipment", ship_date: null },
  { ref: 11, color: "CREMA",           xs: 0, s: 15, m: 25, l: 25, xl: 15, xxl: 0, total: 80,  status: "Awaiting Shipment", ship_date: null },
  { ref: 11, color: "NAVY",            xs: 0, s: 15, m: 25, l: 25, xl: 15, xxl: 0, total: 80,  status: "Awaiting Shipment", ship_date: null },
];

// ─── INVENTORY ───────────────────────────────────────────────────────────────
// All demo rows start as "Awaiting Shipment" with zero received/sold units
// so the dashboard demonstrates the zero-state paths. A real ingestion
// pipeline (Prompt 2) will mutate these via Shopify + manual updates.
const EMPTY_CHANNELS = { pr_store: 0, web: 0, madrid: 0 };

export const DEMO_INVENTORY: InventoryRow[] = [
  // ORDER 2121
  { order_number: 2121, ref: "1",  product_name: "Classic Tee",    color: "Navy",            ordered_qty: 100, order_date: null, ship_date: null, received_qty: 0, channel_sales: { ...EMPTY_CHANNELS }, seeded_qty: 0, faulty_qty: 0, claim_status: null, status: "Awaiting Shipment" },
  { order_number: 2121, ref: "1",  product_name: "Classic Tee",    color: "Gray",            ordered_qty: 100, order_date: null, ship_date: null, received_qty: 0, channel_sales: { ...EMPTY_CHANNELS }, seeded_qty: 0, faulty_qty: 0, claim_status: null, status: "Awaiting Shipment" },
  { order_number: 2121, ref: "2",  product_name: "Essential Polo", color: "Black",           ordered_qty: 100, order_date: null, ship_date: null, received_qty: 0, channel_sales: { ...EMPTY_CHANNELS }, seeded_qty: 0, faulty_qty: 0, claim_status: null, status: "Awaiting Shipment" },
  { order_number: 2121, ref: "2",  product_name: "Essential Polo", color: "Gray",            ordered_qty: 100, order_date: null, ship_date: null, received_qty: 0, channel_sales: { ...EMPTY_CHANNELS }, seeded_qty: 0, faulty_qty: 0, claim_status: null, status: "Awaiting Shipment" },
  { order_number: 2121, ref: "2",  product_name: "Essential Polo", color: "Navy",            ordered_qty: 100, order_date: null, ship_date: null, received_qty: 0, channel_sales: { ...EMPTY_CHANNELS }, seeded_qty: 0, faulty_qty: 0, claim_status: null, status: "Awaiting Shipment" },
  { order_number: 2121, ref: "3",  product_name: "Utility Jacket", color: "Olive",           ordered_qty: 100, order_date: null, ship_date: null, received_qty: 0, channel_sales: { ...EMPTY_CHANNELS }, seeded_qty: 0, faulty_qty: 0, claim_status: null, status: "Awaiting Shipment" },
  { order_number: 2121, ref: "3",  product_name: "Utility Jacket", color: "Black",           ordered_qty: 100, order_date: null, ship_date: null, received_qty: 0, channel_sales: { ...EMPTY_CHANNELS }, seeded_qty: 0, faulty_qty: 0, claim_status: null, status: "Awaiting Shipment" },
  { order_number: 2121, ref: "4",  product_name: "Knit Sweater",   color: "Cream",           ordered_qty: 100, order_date: null, ship_date: null, received_qty: 0, channel_sales: { ...EMPTY_CHANNELS }, seeded_qty: 0, faulty_qty: 0, claim_status: null, status: "Awaiting Shipment" },
  { order_number: 2121, ref: "4",  product_name: "Knit Sweater",   color: "Navy",            ordered_qty: 100, order_date: null, ship_date: null, received_qty: 0, channel_sales: { ...EMPTY_CHANNELS }, seeded_qty: 0, faulty_qty: 0, claim_status: null, status: "Awaiting Shipment" },

  // ORDER 2120
  { order_number: 2120, ref: "5",  product_name: "Frsh Embroidery Tee",      color: "White",            ordered_qty: 100, order_date: null, ship_date: null, received_qty: 0, channel_sales: { ...EMPTY_CHANNELS }, seeded_qty: 0, faulty_qty: 0, claim_status: null, status: "Awaiting Shipment" },
  { order_number: 2120, ref: "5a", product_name: "Frsh Embroidery Tee Fade", color: "Navy Desgastado",  ordered_qty: 100, order_date: null, ship_date: null, received_qty: 0, channel_sales: { ...EMPTY_CHANNELS }, seeded_qty: 0, faulty_qty: 0, claim_status: null, status: "Awaiting Shipment" },
  { order_number: 2120, ref: "5a", product_name: "Frsh Embroidery Tee Fade", color: "Plomo Desgastado", ordered_qty: 100, order_date: null, ship_date: null, received_qty: 0, channel_sales: { ...EMPTY_CHANNELS }, seeded_qty: 0, faulty_qty: 0, claim_status: null, status: "Awaiting Shipment" },
  { order_number: 2120, ref: "5a", product_name: "Frsh Embroidery Tee Fade", color: "Negro Desgastado", ordered_qty: 100, order_date: null, ship_date: null, received_qty: 0, channel_sales: { ...EMPTY_CHANNELS }, seeded_qty: 0, faulty_qty: 0, claim_status: null, status: "Awaiting Shipment" },
  { order_number: 2120, ref: "5b", product_name: "FRSHCO Bordado Jersey",    color: "Blue",             ordered_qty: 100, order_date: null, ship_date: null, received_qty: 0, channel_sales: { ...EMPTY_CHANNELS }, seeded_qty: 0, faulty_qty: 0, claim_status: null, status: "Awaiting Shipment" },
  { order_number: 2120, ref: "6",  product_name: "FrshCo Checkerboard Jersey", color: "Green",          ordered_qty: 100, order_date: null, ship_date: null, received_qty: 0, channel_sales: { ...EMPTY_CHANNELS }, seeded_qty: 0, faulty_qty: 0, claim_status: null, status: "Awaiting Shipment" },
  { order_number: 2120, ref: "7",  product_name: "FRSHCO Football Tee",      color: "B & R",            ordered_qty: 100, order_date: null, ship_date: null, received_qty: 0, channel_sales: { ...EMPTY_CHANNELS }, seeded_qty: 0, faulty_qty: 0, claim_status: null, status: "Awaiting Shipment" },
  { order_number: 2120, ref: "8",  product_name: "FRSHCO Football Polo",     color: "B & R",            ordered_qty: 100, order_date: null, ship_date: null, received_qty: 0, channel_sales: { ...EMPTY_CHANNELS }, seeded_qty: 0, faulty_qty: 0, claim_status: null, status: "Awaiting Shipment" },
  { order_number: 2120, ref: "9",  product_name: "Frsh Co Heart Tee",        color: "Navy",             ordered_qty: 100, order_date: null, ship_date: null, received_qty: 0, channel_sales: { ...EMPTY_CHANNELS }, seeded_qty: 0, faulty_qty: 0, claim_status: null, status: "Awaiting Shipment" },
  { order_number: 2120, ref: "9",  product_name: "Frsh Co Heart Tee",        color: "Crema",            ordered_qty: 100, order_date: null, ship_date: null, received_qty: 0, channel_sales: { ...EMPTY_CHANNELS }, seeded_qty: 0, faulty_qty: 0, claim_status: null, status: "Awaiting Shipment" },
  { order_number: 2120, ref: "10", product_name: "Frsh Co Heart Tee",        color: "Black",            ordered_qty: 100, order_date: null, ship_date: null, received_qty: 0, channel_sales: { ...EMPTY_CHANNELS }, seeded_qty: 0, faulty_qty: 0, claim_status: null, status: "Awaiting Shipment" },
  { order_number: 2120, ref: "10", product_name: "Frsh Co Heart Tee",        color: "Red Orange",       ordered_qty: 100, order_date: null, ship_date: null, received_qty: 0, channel_sales: { ...EMPTY_CHANNELS }, seeded_qty: 0, faulty_qty: 0, claim_status: null, status: "Awaiting Shipment" },
  { order_number: 2120, ref: "11", product_name: "Fresh Regular Hoodie",     color: "Crema",            ordered_qty: 80,  order_date: null, ship_date: null, received_qty: 0, channel_sales: { ...EMPTY_CHANNELS }, seeded_qty: 0, faulty_qty: 0, claim_status: null, status: "Awaiting Shipment" },
  { order_number: 2120, ref: "11", product_name: "Fresh Regular Hoodie",     color: "Navy",             ordered_qty: 80,  order_date: null, ship_date: null, received_qty: 0, channel_sales: { ...EMPTY_CHANNELS }, seeded_qty: 0, faulty_qty: 0, claim_status: null, status: "Awaiting Shipment" },
];

// ─── SHOPIFY ORDERS ──────────────────────────────────────────────────────────
// Note: each order.total must equal the sum of items[].price (schema refine).
// Fixed from the original mock data:
//  - #54759: 183.98 -> 183.97 (items sum to 129.99 + 34.99 + 18.99)
//  - #54761: 259.97 -> 259.98 (items sum to 259.98)
// The SKUs that didn't exist before (FRSH-004-CAM, FRSH-005-WHT, FRSH-006-BLK)
// now have matching products defined above.
export const DEMO_SHOPIFY_ORDERS: ShopifyOrder[] = [
  { id: "54759", number: "#54759", customer: "Carlos M.",    date: "Apr 16", total: 183.97, status: "fulfilled",   payment: "paid", confirmed: true,
    items: [{ sku: "FRSH-003-OLV", qty: 1, price: 129.99 }, { sku: "FRSH-001-NVY", qty: 1, price: 34.99 }, { sku: "FRSH-001-GRY", qty: 1, price: 18.99 }] },
  { id: "54758", number: "#54758", customer: "Sofia R.",     date: "Apr 16", total: 69.13,  status: "unfulfilled", payment: "paid", confirmed: true,
    items: [{ sku: "FRSH-002-BLK", qty: 1, price: 44.99 }, { sku: "FRSH-001-NVY", qty: 1, price: 24.14 }] },
  { id: "54760", number: "#54760", customer: "James T.",     date: "Apr 16", total: 60.21,  status: "unfulfilled", payment: "paid", confirmed: true,
    items: [{ sku: "FRSH-004-CAM", qty: 1, price: 60.21 }] },
  { id: "54761", number: "#54761", customer: "Ana L.",       date: "Apr 16", total: 259.98, status: "fulfilled",   payment: "paid", confirmed: false,
    items: [{ sku: "FRSH-003-OLV", qty: 2, price: 259.98 }] },
  { id: "54762", number: "#54762", customer: "Miguel A.",    date: "Apr 16", total: 44.99,  status: "fulfilled",   payment: "paid", confirmed: false,
    items: [{ sku: "FRSH-002-GRY", qty: 1, price: 44.99 }] },
  { id: "54763", number: "#54763", customer: "Elena V.",     date: "Apr 16", total: 174.98, status: "fulfilled",   payment: "paid", confirmed: false,
    items: [{ sku: "FRSH-005-WHT", qty: 2, price: 174.98 }] },
  { id: "54764", number: "#54764", customer: "David K.",     date: "Apr 17", total: 89.99,  status: "unfulfilled", payment: "paid", confirmed: false,
    items: [{ sku: "FRSH-006-BLK", qty: 1, price: 89.99 }] },
  { id: "54765", number: "#54765", customer: "Laura P.",     date: "Apr 17", total: 34.99,  status: "fulfilled",   payment: "paid", confirmed: false,
    items: [{ sku: "FRSH-001-GRY", qty: 1, price: 34.99 }] },
  { id: "54766", number: "#54766", customer: "Marcos S.",    date: "Apr 17", total: 129.99, status: "fulfilled",   payment: "paid", confirmed: false,
    items: [{ sku: "FRSH-003-OLV", qty: 1, price: 129.99 }] },
  { id: "54767", number: "#54767", customer: "Valentina R.", date: "Apr 17", total: 79.98,  status: "unfulfilled", payment: "paid", confirmed: false,
    items: [{ sku: "FRSH-002-NVY", qty: 1, price: 44.99 }, { sku: "FRSH-001-NVY", qty: 1, price: 34.99 }] },
  { id: "54768", number: "#54768", customer: "Pedro L.",     date: "Apr 17", total: 44.99,  status: "fulfilled",   payment: "paid", confirmed: false,
    items: [{ sku: "FRSH-002-BLK", qty: 1, price: 44.99 }] },
  { id: "54769", number: "#54769", customer: "Isabel M.",    date: "Apr 17", total: 69.98,  status: "unfulfilled", payment: "paid", confirmed: false,
    items: [{ sku: "FRSH-001-NVY", qty: 2, price: 69.98 }] },
  { id: "54770", number: "#54770", customer: "Rodrigo F.",   date: "Apr 17", total: 129.99, status: "fulfilled",   payment: "paid", confirmed: false,
    items: [{ sku: "FRSH-003-OLV", qty: 1, price: 129.99 }] },
  { id: "54771", number: "#54771", customer: "Carmen A.",    date: "Apr 17", total: 44.99,  status: "fulfilled",   payment: "paid", confirmed: false,
    items: [{ sku: "FRSH-002-GRY", qty: 1, price: 44.99 }] },
  { id: "54772", number: "#54772", customer: "Javier O.",    date: "Apr 17", total: 34.99,  status: "fulfilled",   payment: "paid", confirmed: false,
    items: [{ sku: "FRSH-001-GRY", qty: 1, price: 34.99 }] },
  { id: "54773", number: "#54773", customer: "Lucia P.",     date: "Apr 17", total: 79.99,  status: "unfulfilled", payment: "paid", confirmed: false,
    items: [{ sku: "FRSH-004-CAM", qty: 1, price: 79.99 }] },
  { id: "54774", number: "#54774", customer: "Tomás V.",     date: "Apr 17", total: 44.99,  status: "fulfilled",   payment: "paid", confirmed: false,
    items: [{ sku: "FRSH-002-BLK", qty: 1, price: 44.99 }] },
  { id: "54775", number: "#54775", customer: "Natalia C.",   date: "Apr 17", total: 129.99, status: "fulfilled",   payment: "paid", confirmed: false,
    items: [{ sku: "FRSH-003-OLV", qty: 1, price: 129.99 }] },
  { id: "54776", number: "#54776", customer: "Andrés M.",    date: "Apr 17", total: 34.99,  status: "unfulfilled", payment: "paid", confirmed: false,
    items: [{ sku: "FRSH-001-NVY", qty: 1, price: 34.99 }] },
  { id: "54777", number: "#54777", customer: "Gabriela S.",  date: "Apr 17", total: 44.99,  status: "fulfilled",   payment: "paid", confirmed: false,
    items: [{ sku: "FRSH-002-NVY", qty: 1, price: 44.99 }] },
  { id: "54778", number: "#54778", customer: "Felipe R.",    date: "Apr 17", total: 129.99, status: "fulfilled",   payment: "paid", confirmed: false,
    items: [{ sku: "FRSH-003-OLV", qty: 1, price: 129.99 }] },
];

// ─── ORCHESTRATOR LOG (demo only; not yet part of a schema) ─────────────────
export interface DemoOrchestratorLog {
  id: number;
  agent: string;
  severity: "critical" | "medium" | "info";
  message: string;
  time: string;
}

// Deduplicated from the original mock — the three identical
// "5 orders arrived without specific item content" entries are now one.
export const DEMO_ORCHESTRATOR_LOGS: DemoOrchestratorLog[] = [
  { id: 1, agent: "FRSH-INVENTORY", severity: "medium", message: "Order #54759 — inventory deducted: FRSH-003-OLV ×1, FRSH-001-NVY ×1", time: "08:14" },
  { id: 2, agent: "FRSH-INVENTORY", severity: "medium", message: "Order #54758 — unfulfilled: no pick instruction sent", time: "08:15" },
  { id: 3, agent: "FRSH-INVENTORY", severity: "medium", message: "Order #54760 — unfulfilled: FRSH-004-CAM stock check pending", time: "08:15" },
  { id: 4, agent: "FRSH-SALES",     severity: "info",   message: "Daily revenue confirmed: $313.32 from 3 Orchestrator-verified orders", time: "08:20" },
  { id: 5, agent: "FRSH-INVENTORY", severity: "medium", message: "5 orders arrived without specific item content — manual review required", time: "08:22" },
  { id: 6, agent: "FRSH-INVENTORY", severity: "info",   message: "Inventory sync completed — 6 SKUs updated", time: "08:30" },
  { id: 7, agent: "FRSH-INVENTORY", severity: "info",   message: "Daily digest generated and dispatched via email", time: "08:35" },
];

// ─── REVENUE TREND (14-day demo series for the Analytics tab) ───────────────
export interface DemoDailyRevenue {
  date: string;
  revenue: number;
  orders: number;
}

export const DEMO_REVENUE_TREND: DemoDailyRevenue[] = [
  { date: "Apr 3",     revenue: 1240,  orders: 8 },
  { date: "Apr 4",     revenue: 890,   orders: 6 },
  { date: "Apr 5",     revenue: 2100,  orders: 14 },
  { date: "Apr 6",     revenue: 1750,  orders: 11 },
  { date: "Apr 7",     revenue: 3200,  orders: 21 },
  { date: "Apr 8",     revenue: 2800,  orders: 18 },
  { date: "Apr 9",     revenue: 1600,  orders: 10 },
  { date: "Apr 10",    revenue: 2400,  orders: 15 },
  { date: "Apr 11",    revenue: 3100,  orders: 20 },
  { date: "Apr 12",    revenue: 2750,  orders: 17 },
  { date: "Apr 13",    revenue: 1900,  orders: 12 },
  { date: "Apr 14",    revenue: 4200,  orders: 28 },
  { date: "Apr 15",    revenue: 3800,  orders: 25 },
  { date: "Apr 16-17", revenue: 313.32, orders: 21 },
];

// ─── API INTEGRATIONS (demo catalog) ─────────────────────────────────────────
export interface DemoApiIntegration {
  id: string;
  name: string;
  type: "pos" | "inventory" | "ecommerce" | "erp";
  status: "connected" | "disconnected" | "pending";
  description: string;
  apiKeyPlaceholder: string;
  docsUrl: string;
  logoColor: string;
}

export const DEMO_API_INTEGRATIONS: DemoApiIntegration[] = [
  { id: "shopify",     name: "Shopify",              type: "ecommerce", status: "disconnected", description: "Sync web store sales, inventory, and product data in real time.",                apiKeyPlaceholder: "shpat_xxxxxxxxxxxxxxxxxxxx",       docsUrl: "https://shopify.dev/docs/api",                                      logoColor: "#96BF48" },
  { id: "square",      name: "Square POS",           type: "pos",       status: "disconnected", description: "Pull PR Store and Madrid Store sales directly from Square terminals.",          apiKeyPlaceholder: "sq0atp-xxxxxxxxxxxxxxxxxxxx",      docsUrl: "https://developer.squareup.com/docs",                               logoColor: "#00D4FF" },
  { id: "lightspeed",  name: "Lightspeed Retail",    type: "pos",       status: "disconnected", description: "Connect Lightspeed POS for multi-location inventory and sales sync.",          apiKeyPlaceholder: "ls_xxxxxxxxxxxxxxxxxxxxxxxx",      docsUrl: "https://developers.lightspeedhq.com",                               logoColor: "#FF6B1A" },
  { id: "cin7",        name: "Cin7 / DEAR",          type: "inventory", status: "disconnected", description: "Full inventory management, purchase orders, and supplier sync.",               apiKeyPlaceholder: "cin7_xxxxxxxxxxxxxxxxxxxxxxxx",    docsUrl: "https://dear.systems/api",                                          logoColor: "#BF5FFF" },
  { id: "tradegecko",  name: "QuickBooks Commerce",  type: "inventory", status: "disconnected", description: "Order management, B2B portal, and inventory across all channels.",            apiKeyPlaceholder: "qbc_xxxxxxxxxxxxxxxxxxxxxxxx",     docsUrl: "https://developer.intuit.com",                                      logoColor: "#39FF14" },
  { id: "woocommerce", name: "WooCommerce",          type: "ecommerce", status: "disconnected", description: "Sync WooCommerce web store orders and product catalog.",                       apiKeyPlaceholder: "ck_xxxxxxxxxxxxxxxxxxxx",          docsUrl: "https://woocommerce.github.io/woocommerce-rest-api-docs",            logoColor: "#FF2D78" },
];
