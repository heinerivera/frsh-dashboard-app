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

export interface DataSource {
  readonly name: string;
  readonly isLive: boolean;

  getProducts(): Promise<DataSnapshot<Product>>;
  getSizeMatrix(): Promise<DataSnapshot<SizeRow>>;
  getInventory(): Promise<DataSnapshot<InventoryRow>>;
  getShopifyOrders(): Promise<DataSnapshot<ShopifyOrder>>;
}
