import type { DataSource, DataSnapshot } from "../DataSource";
import { Product, SizeRow, InventoryRow, ShopifyOrder } from "@shared/schemas";
import {
  DEMO_PRODUCTS,
  DEMO_SIZE_MATRIX,
  DEMO_INVENTORY,
  DEMO_SHOPIFY_ORDERS,
} from "@shared/demoData";

function snapshot<T>(data: T[], label = "seed"): DataSnapshot<T> {
  const now = new Date().toISOString();
  return {
    data,
    provenance: {
      source: "demo",
      source_id: label,
      ingested_at: now,
      source_ref: "hardcoded",
    },
    fetched_at: now,
  };
}

export class DemoDataSource implements DataSource {
  readonly name = "Demo Mode";
  readonly isLive = false;

  async getProducts(): Promise<DataSnapshot<Product>> {
    if (import.meta.env.DEV) DEMO_PRODUCTS.forEach((p) => Product.parse(p));
    return snapshot(DEMO_PRODUCTS);
  }

  async getSizeMatrix(): Promise<DataSnapshot<SizeRow>> {
    if (import.meta.env.DEV) DEMO_SIZE_MATRIX.forEach((r) => SizeRow.parse(r));
    return snapshot(DEMO_SIZE_MATRIX);
  }

  // Demo data is time-invariant — filter params are accepted for interface
  // uniformity with the live API source but ignored here.
  async getInventory(): Promise<DataSnapshot<InventoryRow>> {
    if (import.meta.env.DEV) DEMO_INVENTORY.forEach((r) => InventoryRow.parse(r));
    return snapshot(DEMO_INVENTORY);
  }

  async getShopifyOrders(): Promise<DataSnapshot<ShopifyOrder>> {
    if (import.meta.env.DEV) DEMO_SHOPIFY_ORDERS.forEach((o) => ShopifyOrder.parse(o));
    return snapshot(DEMO_SHOPIFY_ORDERS);
  }
}
