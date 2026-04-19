import type { Product, SizeRow, InventoryRow } from "@shared/schemas";

export interface Stats {
  totalOrdered: number;
  totalReceived: number;
  totalSold: number;
  totalInStock: number;
  totalSeeded: number;
  totalFaulty: number;
  totalCostUsd: number;
  totalRevenueUsd: number;
  totalGrossProfitUsd: number;
  totalRetailPotentialUsd: number;
  fillRate: number;
  sellThroughRate: number;
  faultyRate: number;
  grossMarginPct: number;
  avgCatalogMarginPct: number;
  numProducts: number;
  numColorVariants: number;
}

export function computeStats(
  products: Product[],
  sizeMatrix: SizeRow[],
  inventory: InventoryRow[],
  fx: { eurToUsd: number }
): Stats {
  const productByRef = new Map(products.map((p) => [p.ref, p]));

  const totalOrdered = inventory.reduce((s, r) => s + r.ordered_qty, 0);
  const totalReceived = inventory.reduce((s, r) => s + r.received_qty, 0);
  const totalSold = inventory.reduce(
    (s, r) => s + r.channel_sales.pr_store + r.channel_sales.web + r.channel_sales.madrid,
    0
  );
  const totalSeeded = inventory.reduce((s, r) => s + r.seeded_qty, 0);
  const totalFaulty = inventory.reduce((s, r) => s + r.faulty_qty, 0);
  const totalInStock = Math.max(0, totalReceived - totalSold - totalSeeded - totalFaulty);

  const totalCostUsd = inventory.reduce((s, r) => {
    const p = productByRef.get(Number(r.ref));
    if (!p) return s;
    return s + p.unit_cost_eur * fx.eurToUsd * r.ordered_qty;
  }, 0);

  const totalRevenueUsd = inventory.reduce((s, r) => {
    const p = productByRef.get(Number(r.ref));
    if (!p) return s;
    const unitsSold =
      r.channel_sales.pr_store + r.channel_sales.web + r.channel_sales.madrid;
    return s + p.retail_price_usd * unitsSold;
  }, 0);

  const totalCogsForSoldUsd = inventory.reduce((s, r) => {
    const p = productByRef.get(Number(r.ref));
    if (!p) return s;
    const unitsSold =
      r.channel_sales.pr_store + r.channel_sales.web + r.channel_sales.madrid;
    return s + p.unit_cost_eur * fx.eurToUsd * unitsSold;
  }, 0);

  const totalGrossProfitUsd = totalRevenueUsd - totalCogsForSoldUsd;

  const totalRetailPotentialUsd = sizeMatrix.reduce((s, r) => {
    const p = productByRef.get(r.ref);
    if (!p) return s;
    return s + p.retail_price_usd * r.total;
  }, 0);

  const fillRate = totalOrdered > 0 ? totalReceived / totalOrdered : 0;
  const sellThroughRate = totalReceived > 0 ? totalSold / totalReceived : 0;
  const faultyRate = totalReceived > 0 ? totalFaulty / totalReceived : 0;
  const grossMarginPct =
    totalRevenueUsd > 0 ? (totalGrossProfitUsd / totalRevenueUsd) * 100 : 0;

  const avgCatalogMarginPct =
    products.length > 0
      ? products.reduce((s, p) => {
          const costUsd = p.unit_cost_eur * fx.eurToUsd;
          return s + ((p.retail_price_usd - costUsd) / p.retail_price_usd) * 100;
        }, 0) / products.length
      : 0;

  return {
    totalOrdered,
    totalReceived,
    totalSold,
    totalInStock,
    totalSeeded,
    totalFaulty,
    totalCostUsd,
    totalRevenueUsd,
    totalGrossProfitUsd,
    totalRetailPotentialUsd,
    fillRate,
    sellThroughRate,
    faultyRate,
    grossMarginPct,
    avgCatalogMarginPct,
    numProducts: products.length,
    numColorVariants: sizeMatrix.length,
  };
}

export function grossMarginPct(product: Product, eurToUsd: number): number {
  const costUsd = product.unit_cost_eur * eurToUsd;
  if (product.retail_price_usd <= 0) return 0;
  return ((product.retail_price_usd - costUsd) / product.retail_price_usd) * 100;
}
