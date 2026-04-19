import { z } from "zod";

export const ShopifyOrderItem = z.object({
  sku: z.string(),
  qty: z.number().int().positive(),
  price: z.number().nonnegative(),
});
export type ShopifyOrderItem = z.infer<typeof ShopifyOrderItem>;

export const ShopifyOrder = z
  .object({
    id: z.string(),
    number: z.string(),
    customer: z.string(),
    date: z.string(),
    total: z.number().nonnegative(),
    status: z.enum(["fulfilled", "unfulfilled", "refunded", "cancelled"]),
    payment: z.enum(["paid", "pending", "refunded"]),
    items: z.array(ShopifyOrderItem).min(1),
    confirmed: z.boolean(),
  })
  .refine(
    (order) => {
      const sum = order.items.reduce((s, it) => s + it.price, 0);
      return Math.abs(sum - order.total) < 0.01;
    },
    { message: "Order total must reconcile with sum of line items" }
  );
export type ShopifyOrder = z.infer<typeof ShopifyOrder>;
