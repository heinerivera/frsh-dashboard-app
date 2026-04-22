// Shop management endpoints: manual sync trigger + soft-delete disconnect.
//
// Both are admin-only, scoped by shop_domain. Disconnect is intentionally a
// soft delete (sets uninstalled_at on the row) — we do NOT call Shopify's
// token-revoke endpoint. The merchant controls uninstall from their own
// Shopify admin; we just stop treating the shop as active on our side.
//
// Handlers are exported by name so unit tests can invoke them directly with
// mocked req/res, matching the pattern in server/middleware/auth.test.ts.

import { Router, type Request, type Response, type NextFunction } from "express";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { getDb, schema } from "../../db";
import { ApiError, badRequest, notFound } from "../../lib/errors";
import { requireRole } from "../../middleware/auth";
import { pollShop } from "./poll";

export const shopsRouter = Router();

const shopDomainRe = /^[a-z0-9][a-z0-9-]*\.myshopify\.com$/;

const syncBody = z.object({
  shop_domain: z
    .string()
    .regex(shopDomainRe, "shop_domain must look like your-store.myshopify.com"),
});

// POST /api/shopify/sync — body { shop_domain }
export async function syncHandler(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { shop_domain } = syncBody.parse(req.body);
    const db = getDb();
    const rows = await db
      .select({ uninstalled_at: schema.shopify_shops.uninstalled_at })
      .from(schema.shopify_shops)
      .where(eq(schema.shopify_shops.shop_domain, shop_domain))
      .limit(1);
    if (rows.length === 0) {
      throw notFound(`Shopify shop ${shop_domain} not found`);
    }
    if (rows[0].uninstalled_at) {
      throw new ApiError(409, `Shopify shop ${shop_domain} is uninstalled`);
    }

    const result = await pollShop(shop_domain);
    // TODO(product-poll): add `products_synced` once pollShop fetches the
    // products endpoint too. Today products only arrive via webhooks, so
    // returning 0 here would be misleading to the caller.
    res.json({
      success: true,
      shop_domain,
      last_poll_at: result.last_poll_at.toISOString(),
      orders_synced: result.orders_synced,
    });
  } catch (err) {
    next(err);
  }
}

// DELETE /api/shopify/shops/:shop_domain
export async function disconnectHandler(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const shop_domain = req.params.shop_domain;
    if (!shopDomainRe.test(shop_domain)) {
      throw badRequest("Invalid shop_domain in URL");
    }
    const db = getDb();
    const rows = await db
      .select({ uninstalled_at: schema.shopify_shops.uninstalled_at })
      .from(schema.shopify_shops)
      .where(eq(schema.shopify_shops.shop_domain, shop_domain))
      .limit(1);
    if (rows.length === 0 || rows[0].uninstalled_at) {
      throw notFound(
        `Shopify shop ${shop_domain} not found or already uninstalled`,
      );
    }
    const uninstalled_at = new Date();
    await db
      .update(schema.shopify_shops)
      .set({ uninstalled_at })
      .where(eq(schema.shopify_shops.shop_domain, shop_domain));

    res.json({
      success: true,
      shop_domain,
      uninstalled_at: uninstalled_at.toISOString(),
    });
  } catch (err) {
    next(err);
  }
}

shopsRouter.post("/sync", requireRole("admin"), syncHandler);
shopsRouter.delete(
  "/shops/:shop_domain",
  requireRole("admin"),
  disconnectHandler,
);
