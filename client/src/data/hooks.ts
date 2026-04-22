import { useState, useEffect } from "react";
import { getDataSource } from "./index";
import type { DataSnapshot } from "./DataSource";
import type { Product, SizeRow, InventoryRow, ShopifyOrder } from "@shared/schemas";
import { useFilters } from "@/contexts/FilterContext";

function useDataSnapshot<T>(
  loader: () => Promise<DataSnapshot<T>>,
  deps: unknown[] = [],
) {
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
  }, deps);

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
  const { from, to } = useFilters();
  const fromMs = from.getTime();
  const toMs = to.getTime();
  return useDataSnapshot<InventoryRow>(
    () => getDataSource().getInventory({ from, to }),
    [fromMs, toMs],
  );
}
export function useShopifyOrders() {
  const { from, to } = useFilters();
  const fromMs = from.getTime();
  const toMs = to.getTime();
  return useDataSnapshot<ShopifyOrder>(
    () => getDataSource().getShopifyOrders({ from, to }),
    [fromMs, toMs],
  );
}
