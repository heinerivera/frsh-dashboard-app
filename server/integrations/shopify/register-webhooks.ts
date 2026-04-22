import { env } from "../../lib/env";
import { logger } from "../../lib/logger";
import { registerWebhook, type ShopCredentials } from "./shopify-api";

// TODO(phase 11a → production): Request "Protected Customer Data" approval
// in the Shopify Partners dashboard before enabling this in production.
// Without approval the three `orders/*` topics below fail registration with
// HTTP 403 "This topic requires approved access to protected customer data".
// Products/inventory webhooks register fine without it, so the install
// succeeds but order events silently don't flow. Approval request lives
// under App setup → "Protected customer data access".
// Docs: https://shopify.dev/docs/apps/launch/protected-customer-data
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
