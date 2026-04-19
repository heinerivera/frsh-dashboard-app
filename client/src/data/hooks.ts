import { useState, useEffect } from "react";
import { getDataSource } from "./index";
import type { DataSnapshot } from "./DataSource";
import type { Product, SizeRow, InventoryRow, ShopifyOrder } from "@shared/schemas";

function useDataSnapshot<T>(loader: () => Promise<DataSnapshot<T>>) {
  const [snapshot, setSnapshot] = useState<DataSnapshot<T> | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    loader()
      .then((s) => {
        if (!cancelled) {
          setSnapshot(s);
          setError(null);
        }
      })
      .catch((e) => {
        if (!cancelled) setError(e);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    snapshot,
    data: snapshot?.data ?? [],
    provenance: snapshot?.provenance,
    loading,
    error,
  };
}

export function useProducts() {
  return useDataSnapshot<Product>(() => getDataSource().getProducts());
}
export function useSizeMatrix() {
  return useDataSnapshot<SizeRow>(() => getDataSource().getSizeMatrix());
}
export function useInventory() {
  return useDataSnapshot<InventoryRow>(() => getDataSource().getInventory());
}
export function useShopifyOrders() {
  return useDataSnapshot<ShopifyOrder>(() => getDataSource().getShopifyOrders());
}
