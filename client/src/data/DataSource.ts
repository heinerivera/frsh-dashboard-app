import type {
  Product,
  SizeRow,
  InventoryRow,
  ShopifyOrder,
  DataProvenance,
} from "@shared/schemas";

export interface DataSnapshot<T> {
  data: T[];
  provenance: DataProvenance;
  fetched_at: string;
}

// Date-range filter passed to endpoints that honor `?from=ISO&to=ISO`.
// Sources that don't filter (demo mode, time-invariant tables) accept
// the argument and ignore it — keeping the call-site uniform.
export interface FilterParams {
  from: Date;
  to: Date;
}

export interface DataSource {
  readonly name: string;
  readonly isLive: boolean;

  getProducts(): Promise<DataSnapshot<Product>>;
  getSizeMatrix(): Promise<DataSnapshot<SizeRow>>;
  getInventory(filters?: FilterParams): Promise<DataSnapshot<InventoryRow>>;
  getShopifyOrders(filters?: FilterParams): Promise<DataSnapshot<ShopifyOrder>>;
}
