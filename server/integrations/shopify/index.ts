import { Router } from "express";
import { oauthRouter } from "./oauth";
import { shopsRouter } from "./shops";
import { webhookRouter } from "./webhooks";

// Top-level mounter for non-webhook Shopify routes. The webhook router is
// exported separately because it needs a raw-body middleware and has to be
// mounted BEFORE express.json() in server/index.ts.
export const shopifyRouter = Router();

shopifyRouter.use("/oauth", oauthRouter);
// Mounted at root so routes resolve to /api/shopify/sync and
// /api/shopify/shops/:shop_domain, matching the external contract.
shopifyRouter.use(shopsRouter);

export { webhookRouter } from "./webhooks";
export { startShopifyPoll, stopShopifyPoll } from "./poll";
