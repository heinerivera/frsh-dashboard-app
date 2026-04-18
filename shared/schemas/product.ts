import { z } from "zod";
import { ProductLifecycle, Season } from "./common";

export const Product = z.object({
  sku: z.string().regex(/^FRSH-\d{3}-[A-Z]{3}$/, "Format: FRSH-NNN-XXX"),
  ref: z.number().int().positive(),
  name: z.string().min(1),
  category: z.enum(["Tops", "Outerwear", "Knitwear"]),
  color: z.string().min(1),
  material: z.string().min(1),
  unit_cost_eur: z.number().positive(),
  retail_price_usd: z.number().positive(),
  season: Season,
  launch_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  lifecycle: ProductLifecycle,
  notes: z.string().default(""),
});
export type Product = z.infer<typeof Product>;
