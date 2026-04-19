import { z } from "zod";
import { OrderStatus } from "./common";

export const InventoryRow = z.object({
  order_number: z.number().int().positive(),
  ref: z.string().min(1),
  sku: z.string().optional(),
  product_name: z.string().min(1),
  color: z.string().min(1),
  ordered_qty: z.number().int().nonnegative(),
  order_date: z.string().nullable(),
  ship_date: z.string().nullable(),
  received_qty: z.number().int().nonnegative().default(0),
  channel_sales: z.object({
    pr_store: z.number().int().nonnegative().default(0),
    web: z.number().int().nonnegative().default(0),
    madrid: z.number().int().nonnegative().default(0),
  }),
  seeded_qty: z.number().int().nonnegative().default(0),
  faulty_qty: z.number().int().nonnegative().default(0),
  claim_status: z.string().nullable(),
  status: OrderStatus,
});
export type InventoryRow = z.infer<typeof InventoryRow>;
