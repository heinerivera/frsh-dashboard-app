import { z } from "zod";
import { OrderStatus } from "./common";

export const SizeRowInput = z.object({
  ref: z.number().int().positive(),
  color: z.string().min(1),
  xs: z.number().int().nonnegative(),
  s: z.number().int().nonnegative(),
  m: z.number().int().nonnegative(),
  l: z.number().int().nonnegative(),
  xl: z.number().int().nonnegative(),
  xxl: z.number().int().nonnegative(),
  status: OrderStatus.nullable(),
  ship_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
});

export const SizeRow = SizeRowInput.transform((row) => ({
  ...row,
  total: row.xs + row.s + row.m + row.l + row.xl + row.xxl,
}));
export type SizeRow = z.infer<typeof SizeRow>;
