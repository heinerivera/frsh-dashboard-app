import { z } from "zod";

export const BaseCurrency = z.literal("USD");
export type BaseCurrency = z.infer<typeof BaseCurrency>;

export const CurrencyCode = z.enum(["USD", "EUR"]);
export type CurrencyCode = z.infer<typeof CurrencyCode>;

export const DataSourceType = z.enum([
  "demo",
  "shopify",
  "upload_xlsx",
  "upload_csv",
  "manual",
  "square_pos",
  "lightspeed_pos",
  "quickbooks",
  "cin7",
]);
export type DataSourceType = z.infer<typeof DataSourceType>;

export const DataProvenance = z.object({
  source: DataSourceType,
  source_id: z.string().nullable(),
  ingested_at: z.string().datetime(),
  source_ref: z.string().optional(),
});
export type DataProvenance = z.infer<typeof DataProvenance>;

export const ProductLifecycle = z.enum(["Active", "Pre-Launch", "Discontinued"]);
export type ProductLifecycle = z.infer<typeof ProductLifecycle>;

export const OrderStatus = z.enum([
  "Awaiting Shipment",
  "Ordered",
  "In Production",
  "In Transit",
  "Delivered",
  "Pending",
  "Cancelled",
]);
export type OrderStatus = z.infer<typeof OrderStatus>;

export const InventoryHealth = z.enum(["OK", "Reorder", "Out of Stock"]);
export type InventoryHealth = z.infer<typeof InventoryHealth>;

export const Season = z.string().regex(/^(SS|FW)\d{2}$/, "Format: SS26 or FW26");

export const SalesChannel = z.enum(["pr_store", "web", "madrid"]);
export type SalesChannel = z.infer<typeof SalesChannel>;
