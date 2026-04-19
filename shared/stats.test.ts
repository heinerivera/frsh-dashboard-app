import { describe, it, expect } from "vitest";
import type { Product, SizeRow, InventoryRow } from "@shared/schemas";
import { computeStats, grossMarginPct } from "./stats";

const FX = { eurToUsd: 1.08 };

function makeProduct(overrides: Partial<Product> = {}): Product {
  return {
    sku: "FRSH-001-NVY",
    ref: 1,
    name: "Classic Tee",
    category: "Tops",
    color: "Navy",
    material: "Cotton",
    unit_cost_eur: 10,
    retail_price_usd: 40,
    season: "SS26",
    launch_date: "2026-01-01",
    lifecycle: "Active",
    notes: "",
    ...overrides,
  };
}

function makeSizeRow(overrides: Partial<SizeRow> = {}): SizeRow {
  return {
    ref: 1,
    color: "NAVY",
    xs: 0,
    s: 25,
    m: 25,
    l: 25,
    xl: 25,
    xxl: 0,
    total: 100,
    status: "Ordered",
    ship_date: "2026-03-15",
    ...overrides,
  };
}

function makeInventoryRow(overrides: Partial<InventoryRow> = {}): InventoryRow {
  return {
    order_number: 2121,
    ref: "1",
    product_name: "Classic Tee",
    color: "Navy",
    ordered_qty: 100,
    order_date: null,
    ship_date: null,
    received_qty: 0,
    channel_sales: { pr_store: 0, web: 0, madrid: 0 },
    seeded_qty: 0,
    faulty_qty: 0,
    claim_status: null,
    status: "Awaiting Shipment",
    ...overrides,
  };
}

describe("computeStats", () => {
  it("returns all-zero totals for empty inventory and size matrix", () => {
    const s = computeStats([], [], [], FX);
    expect(s.totalOrdered).toBe(0);
    expect(s.totalRevenueUsd).toBe(0);
    expect(s.totalGrossProfitUsd).toBe(0);
    expect(s.fillRate).toBe(0);
    expect(s.sellThroughRate).toBe(0);
    expect(s.grossMarginPct).toBe(0);
    expect(s.avgCatalogMarginPct).toBe(0);
    expect(s.numProducts).toBe(0);
    expect(s.numColorVariants).toBe(0);
  });

  it("computes fill rate as received / ordered", () => {
    const s = computeStats(
      [makeProduct()],
      [makeSizeRow()],
      [makeInventoryRow({ ordered_qty: 200, received_qty: 150 })],
      FX
    );
    expect(s.fillRate).toBeCloseTo(0.75, 5);
  });

  it("sums channel sales across pr_store, web, and madrid into totalSold", () => {
    const inv = [
      makeInventoryRow({
        received_qty: 100,
        channel_sales: { pr_store: 20, web: 10, madrid: 5 },
      }),
    ];
    const s = computeStats([makeProduct()], [], inv, FX);
    expect(s.totalSold).toBe(35);
    expect(s.sellThroughRate).toBeCloseTo(0.35, 5);
  });

  it("revenue and gross margin use ONLY units actually sold, not units ordered", () => {
    // Product: cost €10 (=> $10.80 at 1.08 fx), retail $40.
    //  30 units sold (20 PR + 10 web): revenue $1200, cogs $10.8*30 = $324, GP $876.
    //  margin = 876/1200 = 73%.
    const inv = [
      makeInventoryRow({
        ordered_qty: 100,
        received_qty: 100,
        channel_sales: { pr_store: 20, web: 10, madrid: 0 },
      }),
    ];
    const s = computeStats([makeProduct()], [], inv, FX);
    expect(s.totalRevenueUsd).toBeCloseTo(1200, 5);
    expect(s.totalGrossProfitUsd).toBeCloseTo(1200 - 10.8 * 30, 5);
    expect(s.grossMarginPct).toBeCloseTo(73, 1);
  });

  it("totalCostUsd is cost of goods ORDERED (includes unreceived), not just sold", () => {
    // Product: cost €10 (=> $10.80), ordered 100, received 0.
    const inv = [makeInventoryRow({ ordered_qty: 100, received_qty: 0 })];
    const s = computeStats([makeProduct()], [], inv, FX);
    expect(s.totalCostUsd).toBeCloseTo(10.8 * 100, 3);
  });

  it("skips inventory rows whose ref does not parse to a known product", () => {
    // ref "5a" is common in demo data for sub-variants; silently missing
    // from products map (until Prompt 2 reconciles them).
    const inv = [makeInventoryRow({ ref: "5a", ordered_qty: 100 })];
    const s = computeStats([makeProduct()], [], inv, FX);
    expect(s.totalOrdered).toBe(100);
    expect(s.totalCostUsd).toBe(0); // no product to join to
  });

  it("computes avgCatalogMarginPct as unweighted mean across products", () => {
    const products = [
      makeProduct({ sku: "FRSH-001-NVY", ref: 1, unit_cost_eur: 10, retail_price_usd: 40 }),
      makeProduct({ sku: "FRSH-002-BLK", ref: 2, unit_cost_eur: 20, retail_price_usd: 50 }),
    ];
    // p1: cost USD 10.8, retail 40 → (40-10.8)/40 = 73%
    // p2: cost USD 21.6, retail 50 → (50-21.6)/50 = 56.8%
    // mean ≈ 64.9%
    const s = computeStats(products, [], [], FX);
    expect(s.avgCatalogMarginPct).toBeCloseTo((73 + 56.8) / 2, 1);
  });
});

describe("grossMarginPct", () => {
  it("returns 0 when retail price is 0", () => {
    const p = makeProduct({ retail_price_usd: 0.0001 });
    p.retail_price_usd = 0 as unknown as number; // bypass schema for edge case
    expect(grossMarginPct(p, 1.08)).toBe(0);
  });

  it("accounts for FX-converted cost", () => {
    // €10 * 1.08 = $10.80 cost, retail $40 → margin = (40-10.8)/40 = 73%
    const p = makeProduct({ unit_cost_eur: 10, retail_price_usd: 40 });
    expect(grossMarginPct(p, 1.08)).toBeCloseTo(73, 1);
  });

  it("changes with the FX rate", () => {
    const p = makeProduct({ unit_cost_eur: 10, retail_price_usd: 40 });
    // Same product at 1.2 fx → cost $12 → margin = 28/40 = 70%
    expect(grossMarginPct(p, 1.2)).toBeCloseTo(70, 1);
  });
});
