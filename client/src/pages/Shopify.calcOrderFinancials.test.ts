import { describe, it, expect } from "vitest";
import type { Product, ShopifyOrder } from "@shared/schemas";
import { calcOrderFinancials } from "./Shopify";

const FX = 1.08;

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

function makeOrder(overrides: Partial<ShopifyOrder> = {}): ShopifyOrder {
  return {
    id: "o1",
    number: "#o1",
    customer: "Test",
    date: "Apr 17",
    total: 100,
    status: "fulfilled",
    payment: "paid",
    items: [{ sku: "FRSH-001-NVY", qty: 1, price: 100 }],
    confirmed: true,
    ...overrides,
  } as ShopifyOrder;
}

describe("calcOrderFinancials", () => {
  it("uses product unit cost (EUR) × fx for a mapped SKU", () => {
    const products = [makeProduct({ unit_cost_eur: 10, retail_price_usd: 40 })];
    const order = makeOrder({
      total: 40,
      items: [{ sku: "FRSH-001-NVY", qty: 1, price: 40 }],
    });
    const fin = calcOrderFinancials(order, products, FX);
    expect(fin.totalCostUsd).toBeCloseTo(10 * 1.08, 5); // $10.80
    expect(fin.grossProfitUsd).toBeCloseTo(40 - 10.8, 5);
    expect(fin.grossMarginPct).toBeCloseTo((29.2 / 40) * 100, 2);
    expect(fin.unmappedSkus).toEqual([]);
  });

  it("multiplies unit cost by qty for a mapped SKU", () => {
    const products = [makeProduct({ unit_cost_eur: 10 })];
    const order = makeOrder({
      total: 80,
      items: [{ sku: "FRSH-001-NVY", qty: 2, price: 80 }],
    });
    const fin = calcOrderFinancials(order, products, FX);
    expect(fin.totalCostUsd).toBeCloseTo(10 * 1.08 * 2, 5); // $21.60
  });

  it("falls back to 35% of this ITEM's price (not the order total) for unmapped SKUs", () => {
    // This is the regression test for the old bug: the previous implementation
    // added `order.total * 0.35` once per line item, so a 3-line order inflated
    // cost ~3× and produced a negative gross profit.
    const products: Product[] = []; // SKU will be unmapped
    const order = makeOrder({
      total: 300,
      items: [
        { sku: "UNKNOWN-A", qty: 1, price: 100 },
        { sku: "UNKNOWN-B", qty: 1, price: 100 },
        { sku: "UNKNOWN-C", qty: 1, price: 100 },
      ],
    });
    const fin = calcOrderFinancials(order, products, FX);
    // Expected: 100*0.35 + 100*0.35 + 100*0.35 = 105.
    // Old (buggy) behavior would have given 300*0.35 * 3 = 315, which is
    // larger than the order total and produces a negative gross profit.
    expect(fin.totalCostUsd).toBeCloseTo(105, 5);
    expect(fin.grossProfitUsd).toBeCloseTo(300 - 105, 5);
    expect(fin.grossProfitUsd).toBeGreaterThan(0); // regression guard
    expect(fin.unmappedSkus).toEqual(["UNKNOWN-A", "UNKNOWN-B", "UNKNOWN-C"]);
  });

  it("mixes mapped and unmapped SKUs correctly; fx applies to the mapped side only", () => {
    const products = [makeProduct({ sku: "FRSH-001-NVY", unit_cost_eur: 10 })];
    const order = makeOrder({
      total: 100,
      items: [
        { sku: "FRSH-001-NVY", qty: 1, price: 40 }, // cost $10.80
        { sku: "UNKNOWN", qty: 1, price: 60 },      // cost $21.00 (60 * 0.35)
      ],
    });
    const fin = calcOrderFinancials(order, products, FX);
    expect(fin.totalCostUsd).toBeCloseTo(10.8 + 21, 5);
    expect(fin.unmappedSkus).toEqual(["UNKNOWN"]);
  });

  it("returns 0% margin when order.total is 0 without throwing", () => {
    const fin = calcOrderFinancials(
      makeOrder({ total: 0, items: [{ sku: "X", qty: 1, price: 0 }] }) as ShopifyOrder,
      [],
      FX
    );
    expect(fin.grossMarginPct).toBe(0);
  });
});
