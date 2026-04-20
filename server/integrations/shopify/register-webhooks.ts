import { env } from "../../lib/env";
import { logger } from "../../lib/logger";
import { registerWebhook, type ShopCredentials } from "./shopify-api";

const TOPICS = [
  "orders/create",
  "orders/updated",
  "orders/cancelled",
  "products/update",
  "inventory_levels/update",
];

export async function registerAllWebhooks(
  creds: ShopCredentials,
): Promise<void> {
  const webhookUrl = `${env.APP_URL.replace(/\/$/, "")}/api/shopify/webhook`;
  // In practice APP_URL is the frontend domain, but the webhook path must
  // resolve to the API. Production deploys should front both on the same
  // origin; dev uses a tunnel (e.g. ngrok) whose URL goes into APP_URL.

  for (const topic of TOPICS) {
    try {
      await registerWebhook(creds, topic, webhookUrl);
      logger.info({ shop: creds.shopDomain, topic }, "registered webhook");
    } catch (err) {
      logger.error({ err, shop: creds.shopDomain, topic }, "webhook register failed");
      // Don't abort the whole install — record + continue.
    }
  }
}
