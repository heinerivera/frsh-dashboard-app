import { eq } from "drizzle-orm";
import { shopifyEnabled } from "../../lib/env";
import { logger } from "../../lib/logger";
import { getDb, schema } from "../../db";
import { decryptToken } from "./crypto";
import { fetchRecentOrders } from "./shopify-api";
import { ingestShopifyOrder } from "./mapper";

// Catch-up poll: every 5 minutes, for each installed shop, fetch orders
// updated in the last 10 minutes and re-run the mapper. Idempotent upserts
// mean this is safe even if webhooks also fired.
const POLL_INTERVAL_MS = 5 * 60 * 1000;
const LOOKBACK_MS = 10 * 60 * 1000;

let timer: NodeJS.Timeout | null = null;

export function startShopifyPoll(): void {
  if (!shopifyEnabled) {
    logger.info("shopify integration disabled — skipping scheduled poll");
    return;
  }
  if (timer) return;
  // Run once shortly after boot, then every POLL_INTERVAL_MS.
  timer = setInterval(pollOnce, POLL_INTERVAL_MS);
  setTimeout(pollOnce, 30_000);
  logger.info({ intervalMs: POLL_INTERVAL_MS }, "shopify poll scheduled");
}

export function stopShopifyPoll(): void {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
}

async function pollOnce(): Promise<void> {
  try {
    const db = getDb();
    const shops = await db.select().from(schema.shopify_shops);
    const since = new Date(Date.now() - LOOKBACK_MS);

    for (const shop of shops) {
      if (shop.uninstalled_at) continue;
      try {
        const token = decryptToken(shop.encrypted_access_token);
        const orders = await fetchRecentOrders(
          { shopDomain: shop.shop_domain, accessToken: token },
          since,
        );
        for (const order of orders) {
          await ingestShopifyOrder(shop.shop_domain, order, "poll");
        }
        await db
          .update(schema.shopify_shops)
          .set({ last_poll_at: new Date() })
          .where(eq(schema.shopify_shops.shop_domain, shop.shop_domain));

        if (orders.length > 0) {
          logger.info(
            { shop: shop.shop_domain, count: orders.length },
            "shopify poll fetched orders",
          );
        }
      } catch (err) {
        logger.error({ err, shop: shop.shop_domain }, "shopify poll failed");
        await db.insert(schema.ingestion_log).values({
          source: "shopify",
          event_type: "poll",
          source_ref: shop.shop_domain,
          status: "failed",
          error: err instanceof Error ? err.message : "unknown",
          completed_at: new Date(),
        });
      }
    }
  } catch (err) {
    logger.error({ err }, "shopify poll tick failed");
  }
}
