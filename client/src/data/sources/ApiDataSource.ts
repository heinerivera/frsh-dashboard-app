import axios from "axios";
import { z } from "zod";
import type { DataSource, DataSnapshot } from "../DataSource";
import {
  Product,
  SizeRow,
  InventoryRow,
  ShopifyOrder,
  DataProvenance,
  type DataSourceType,
} from "@shared/schemas";

// API envelope. Matches what server/routes/* emit.
function envelope<T extends z.ZodTypeAny>(row: T) {
  return z.object({
    data: z.array(row),
    provenance: DataProvenance,
  });
}

// For endpoints where the response carries provenance but the row schema is
// a `.transform()` (like SizeRow), we parse the array separately.

export class ApiDataSource implements DataSource {
  readonly isLive = true;
  readonly name: string;
  private client;

  constructor(baseUrl: string) {
    this.name = `API (${baseUrl.replace(/\/+$/, "")})`;
    this.client = axios.create({
      baseURL: baseUrl.replace(/\/+$/, ""),
      withCredentials: true,
      timeout: 10_000,
    });
  }

  private wrap<T>(data: T[], provenance: DataProvenance): DataSnapshot<T> {
    return { data, provenance, fetched_at: new Date().toISOString() };
  }

  async getProducts(): Promise<DataSnapshot<Product>> {
    const res = await this.client.get("/api/products");
    const parsed = envelope(Product).parse(res.data);
    return this.wrap(parsed.data, parsed.provenance);
  }

  async getSizeMatrix(): Promise<DataSnapshot<SizeRow>> {
    const res = await this.client.get("/api/size-matrix");
    const parsed = envelope(SizeRow).parse(res.data);
    return this.wrap(parsed.data, parsed.provenance);
  }

  async getInventory(): Promise<DataSnapshot<InventoryRow>> {
    const res = await this.client.get("/api/inventory");
    const parsed = envelope(InventoryRow).parse(res.data);
    return this.wrap(parsed.data, parsed.provenance);
  }

  async getShopifyOrders(): Promise<DataSnapshot<ShopifyOrder>> {
    // Per design constraint: source-agnostic route with a filter.
    const res = await this.client.get("/api/orders", {
      params: { source: "shopify" as DataSourceType },
    });
    const parsed = envelope(ShopifyOrder).parse(res.data);
    return this.wrap(parsed.data, parsed.provenance);
  }
}
