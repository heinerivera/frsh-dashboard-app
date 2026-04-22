import axios from "axios";
import { z } from "zod";
import type { DataSource, DataSnapshot, FilterParams } from "../DataSource";
import {
  Product,
  SizeRow,
  InventoryRow,
  ShopifyOrder,
  DataProvenance,
  type DataSourceType,
} from "@shared/schemas";

// Clerk attaches itself to window when ClerkProvider mounts. We reach into
// it at request time so the axios interceptor doesn't need to be recreated
// whenever the session refreshes.
declare global {
  interface Window {
    Clerk?: {
      session?: { getToken: () => Promise<string | null> } | null;
    };
  }
}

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
    this.name = `API (${baseUrl.replace(/\/+$/, "") || "same-origin"})`;
    this.client = axios.create({
      baseURL: baseUrl.replace(/\/+$/, ""),
      withCredentials: true,
      timeout: 10_000,
    });

    // Attach Clerk session JWT on every request. Clerk may not be mounted
    // (dev/demo) — in that case the header is absent and the server's
    // requireAuth middleware is a pass-through.
    this.client.interceptors.request.use(async (config) => {
      try {
        const token = await window.Clerk?.session?.getToken();
        if (token) {
          config.headers.set("Authorization", `Bearer ${token}`);
        }
      } catch {
        // Token fetch failed — let the request go without it; server will 401.
      }
      return config;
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

  async getInventory(filters?: FilterParams): Promise<DataSnapshot<InventoryRow>> {
    const res = await this.client.get("/api/inventory", {
      params: serializeFilters(filters),
    });
    const parsed = envelope(InventoryRow).parse(res.data);
    return this.wrap(parsed.data, parsed.provenance);
  }

  async getShopifyOrders(filters?: FilterParams): Promise<DataSnapshot<ShopifyOrder>> {
    // Per design constraint: source-agnostic route with a filter.
    const res = await this.client.get("/api/orders", {
      params: { source: "shopify" as DataSourceType, ...serializeFilters(filters) },
    });
    const parsed = envelope(ShopifyOrder).parse(res.data);
    return this.wrap(parsed.data, parsed.provenance);
  }
}

function serializeFilters(f?: FilterParams): Record<string, string> | undefined {
  if (!f) return undefined;
  return { from: f.from.toISOString(), to: f.to.toISOString() };
}
