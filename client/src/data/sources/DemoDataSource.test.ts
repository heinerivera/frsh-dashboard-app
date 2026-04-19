import { describe, it, expect } from "vitest";
import { Product, SizeRow, InventoryRow, ShopifyOrder } from "@shared/schemas";
import { DemoDataSource } from "./DemoDataSource";

describe("DemoDataSource", () => {
  const source = new DemoDataSource();

  it("reports as non-live so the demo banner stays on", () => {
    expect(source.isLive).toBe(false);
    expect(source.name).toBe("Demo Mode");
  });

  it("getProducts() returns schema-valid Product rows with demo provenance", async () => {
    const snap = await source.getProducts();
    expect(snap.data.length).toBeGreaterThan(0);
    expect(snap.provenance.source).toBe("demo");
    expect(snap.provenance.source_id).toBe("seed");
    for (const p of snap.data) {
      expect(() => Product.parse(p)).not.toThrow();
    }
  });

  it("getSizeMatrix() returns schema-valid SizeRow rows", async () => {
    const snap = await source.getSizeMatrix();
    expect(snap.data.length).toBeGreaterThan(0);
    for (const r of snap.data) {
      expect(() => SizeRow.parse(r)).not.toThrow();
    }
  });

  it("getInventory() returns schema-valid InventoryRow rows", async () => {
    const snap = await source.getInventory();
    expect(snap.data.length).toBeGreaterThan(0);
    for (const r of snap.data) {
      expect(() => InventoryRow.parse(r)).not.toThrow();
    }
  });

  it("getShopifyOrders() returns orders whose totals reconcile to line items", async () => {
    const snap = await source.getShopifyOrders();
    expect(snap.data.length).toBeGreaterThan(0);
    for (const o of snap.data) {
      // The schema's .refine() enforces total == sum(items[].price) within 1¢.
      expect(() => ShopifyOrder.parse(o)).not.toThrow();
      const sum = o.items.reduce((s, it) => s + it.price, 0);
      expect(Math.abs(sum - o.total)).toBeLessThan(0.01);
    }
  });

  it("every SKU referenced by a Shopify order exists in the product catalog", async () => {
    const [products, orders] = await Promise.all([
      source.getProducts(),
      source.getShopifyOrders(),
    ]);
    const knownSkus = new Set(products.data.map((p) => p.sku));
    const missing: string[] = [];
    for (const o of orders.data) {
      for (const it of o.items) {
        if (!knownSkus.has(it.sku)) missing.push(`${o.number}:${it.sku}`);
      }
    }
    expect(missing).toEqual([]);
  });
});
