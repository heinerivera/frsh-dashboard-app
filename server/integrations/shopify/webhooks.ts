import express, { Router } from "express";
import { env, shopifyEnabled } from "../../lib/env";
import { logger } from "../../lib/logger";
import { getDb, schema } from "../../db";
import { verifyWebhookSignature } from "./hmac";
import { ingestShopifyOrder, markOrderCancelled } from "./mapper";

export const webhookRouter = Router();

// Raw body is required for HMAC verification. Must be mounted BEFORE the
// global express.json() for this path to win.
webhookRouter.use(express.raw({ type: "application/json", limit: "1mb" }));

webhookRouter.post("/", async (req, res, next) => {
  if (!shopifyEnabled) {
    // Respond 200 anyway so Shopify doesn't retry while Shopify is disabled;
    // log + ingestion_log row makes this visible.
    await logAttempt(req, "ignored", null, "shopify_disabled");
    res.status(503).json({ error: "shopify_disabled" });
    return;
  }

  const rawBody = Buffer.isBuffer(req.body)
    ? req.body
    : Buffer.from(req.body ?? "");

  const signature = headerStr(req.headers["x-shopify-hmac-sha256"]);
  const shopDomain = headerStr(req.headers["x-shopify-shop-domain"]) ?? "";
  const topic = headerStr(req.headers["x-shopify-topic"]) ?? "";

  // HMAC first — reject unauth'd traffic before parsing.
  if (!verifyWebhookSignature(rawBody, signature, env.SHOPIFY_WEBHOOK_SECRET!)) {
    await logAttempt(req, "failed", rawBody.length, "hmac_invalid");
    res.status(401).json({ error: "hmac_invalid" });
    return;
  }

  let payload: unknown;
  try {
    payload = JSON.parse(rawBody.toString("utf8"));
  } catch {
    await logAttempt(req, "failed", rawBody.length, "invalid_json");
    res.status(400).json({ error: "invalid_json" });
    return;
  }

  // ACK fast (Shopify requires <5s), then process in-background. For Phase
  // 11a we keep it inline since the mapper is cheap (no network hops).
  // If we start doing slow work, move to a queue.
  try {
    await dispatch(topic, shopDomain, payload);
    await logAttempt(req, "committed", rawBody.length, null);
    res.status(200).json({ ok: true });
  } catch (err) {
    logger.error({ err, topic, shopDomain }, "webhook processing failed");
    await logAttempt(
      req,
      "failed",
      rawBody.length,
      err instanceof Error ? err.message : "unknown",
    );
    // Still ACK 200 so Shopify doesn't replay forever; the ingestion_log row
    // is the replay source. Phase 14 adds a replay UI.
    res.status(200).json({ ok: false });
    next(err);
  }
});

async function dispatch(
  topic: string,
  shopDomain: string,
  payload: unknown,
): Promise<void> {
  switch (topic) {
    case "orders/create":
    case "orders/updated":
      await ingestShopifyOrder(shopDomain, payload, topic);
      return;
    case "orders/cancelled": {
      const id = (payload as { id?: number | string })?.id;
      if (id != null) await markOrderCancelled(String(id));
      return;
    }
    case "products/update":
    case "inventory_levels/update":
      // TODO: Phase 14 — fold product + inventory_level updates into
      // dedicated tables. For 11a we still log + ACK so Shopify sees 200.
      logger.info({ topic, shopDomain }, "webhook received but not yet applied");
      return;
    default:
      logger.warn({ topic, shopDomain }, "unhandled webhook topic");
  }
}

function headerStr(v: string | string[] | undefined): string | undefined {
  if (Array.isArray(v)) return v[0];
  return v;
}

async function logAttempt(
  req: express.Request,
  status: string,
  bytes: number | null,
  error: string | null,
): Promise<void> {
  try {
    const db = getDb();
    await db.insert(schema.ingestion_log).values({
      source: "shopify",
      event_type: "webhook",
      source_ref: headerStr(req.headers["x-shopify-topic"]) ?? null,
      status,
      bytes,
      actor: headerStr(req.headers["x-shopify-shop-domain"]) ?? "shopify",
      error,
      metadata: {
        webhook_id: headerStr(req.headers["x-shopify-webhook-id"]) ?? null,
        triggered_at: headerStr(req.headers["x-shopify-triggered-at"]) ?? null,
      },
      completed_at: new Date(),
    });
  } catch (err) {
    // Don't let logging failures break the webhook flow.
    logger.error({ err }, "failed to write ingestion_log row");
  }
}
