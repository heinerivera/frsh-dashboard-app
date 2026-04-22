import { Router } from "express";
import { oauthRouter } from "./oauth";
import { webhookRouter } from "./webhooks";

// Top-level mounter for non-webhook Shopify routes. The webhook router is
// exported separately because it needs a raw-body middleware and has to be
// mounted BEFORE express.json() in server/index.ts.
export const shopifyRouter = Router();

shopifyRouter.use("/oauth", oauthRouter);

export { webhookRouter } from "./webhooks";
export { startShopifyPoll, stopShopifyPoll } from "./poll";
