import { Router } from "express";
import { randomBytes } from "node:crypto";
import { z } from "zod";
import { env, shopifyEnabled } from "../../lib/env";
import { logger } from "../../lib/logger";
import { ApiError, badRequest } from "../../lib/errors";
import { getDb, schema } from "../../db";
import { requireRole } from "../../middleware/auth";
import { encryptToken } from "./crypto";
import { verifyOAuthHmac } from "./hmac";
import { exchangeCodeForToken } from "./shopify-api";
import { registerAllWebhooks } from "./register-webhooks";

// Augment session typing so TS is happy with our nonce stash.
declare module "express-session" {
  interface SessionData {
    shopifyOAuthState?: Record<string, string>; // shopDomain → nonce
  }
}

export const oauthRouter = Router();

const shopDomainRe = /^[a-z0-9][a-z0-9-]*\.myshopify\.com$/;

function requireShopifyEnabled() {
  if (!shopifyEnabled) {
    throw new ApiError(
      503,
      "Shopify integration is not configured on this server. " +
        "Set SHOPIFY_CLIENT_ID / SHOPIFY_CLIENT_SECRET / SHOPIFY_WEBHOOK_SECRET / SHOPIFY_ENCRYPTION_KEY in env.",
    );
  }
}

// GET /api/shopify/oauth/install?shop=xxx.myshopify.com
// Admin-only. Stashes an anti-CSRF nonce in the session, redirects to
// Shopify's authorize screen.
oauthRouter.get("/install", requireRole("admin"), (req, res, next) => {
  try {
    requireShopifyEnabled();
    const { shop } = z
      .object({ shop: z.string() })
      .parse(req.query);
    if (!shopDomainRe.test(shop)) {
      throw badRequest("Invalid shop domain (expected xxx.myshopify.com)");
    }

    const nonce = randomBytes(16).toString("hex");
    req.session.shopifyOAuthState ??= {};
    req.session.shopifyOAuthState[shop] = nonce;

    const authorizeUrl = new URL(`https://${shop}/admin/oauth/authorize`);
    authorizeUrl.searchParams.set("client_id", env.SHOPIFY_CLIENT_ID!);
    authorizeUrl.searchParams.set("scope", env.SHOPIFY_SCOPES);
    authorizeUrl.searchParams.set(
      "redirect_uri",
      `${env.APP_URL.replace(/\/$/, "")}/api/shopify/oauth/callback`,
    );
    authorizeUrl.searchParams.set("state", nonce);

    res.redirect(authorizeUrl.toString());
  } catch (err) {
    next(err);
  }
});

// GET /api/shopify/oauth/callback?code=...&shop=...&hmac=...&state=...
// Admin-only. Shopify redirects the user's browser here after authorization.
// Authentication carries through the Clerk session cookie (same-origin) or
// the __clerk_token fallback; session nonce + HMAC provide CSRF protection.
oauthRouter.get("/callback", requireRole("admin"), async (req, res, next) => {
  try {
    requireShopifyEnabled();

    const params = z
      .object({
        code: z.string(),
        shop: z.string(),
        hmac: z.string(),
        state: z.string(),
      })
      .parse(req.query);

    if (!shopDomainRe.test(params.shop)) {
      throw badRequest("Invalid shop domain on callback");
    }

    const savedNonce = req.session.shopifyOAuthState?.[params.shop];
    if (!savedNonce || savedNonce !== params.state) {
      throw new ApiError(403, "OAuth state/nonce mismatch — request rejected");
    }
    delete req.session.shopifyOAuthState?.[params.shop];

    // Verify HMAC over remaining params (Shopify signs the callback URL).
    // Express's ParsedQs type allows nested objects; our HMAC check treats
    // arrays/strings only, so we coerce.
    const flatQuery = req.query as Record<
      string,
      string | string[] | undefined
    >;
    if (!verifyOAuthHmac(flatQuery, env.SHOPIFY_CLIENT_SECRET!)) {
      throw new ApiError(403, "OAuth HMAC verification failed");
    }

    // Exchange code for access token.
    const tokenRes = await exchangeCodeForToken(
      params.shop,
      params.code,
      env.SHOPIFY_CLIENT_ID!,
      env.SHOPIFY_CLIENT_SECRET!,
    );

    const encrypted = encryptToken(tokenRes.access_token);
    const db = getDb();

    await db
      .insert(schema.shopify_shops)
      .values({
        shop_domain: params.shop,
        encrypted_access_token: encrypted,
        scope: tokenRes.scope,
      })
      .onConflictDoUpdate({
        target: schema.shopify_shops.shop_domain,
        set: {
          encrypted_access_token: encrypted,
          scope: tokenRes.scope,
          uninstalled_at: null,
        },
      });

    await db.insert(schema.ingestion_log).values({
      source: "shopify",
      event_type: "oauth_install",
      source_ref: params.shop,
      status: "committed",
      actor: "shopify_oauth",
      completed_at: new Date(),
    });

    // Register webhooks — don't block on failures (logged + continue).
    await registerAllWebhooks({
      shopDomain: params.shop,
      accessToken: tokenRes.access_token,
    });

    logger.info({ shop: params.shop }, "Shopify install complete");

    // Redirect user back to the frontend /shopify page.
    const dest = new URL("/shopify", env.APP_URL);
    dest.searchParams.set("connected", params.shop);
    res.redirect(dest.toString());
  } catch (err) {
    next(err);
  }
});

// GET /api/shopify/oauth/status — used by the frontend to render the
// "connected shops" list. Returns shop domains only, never tokens.
oauthRouter.get("/status", async (_req, res, next) => {
  try {
    const db = getDb();
    const shops = await db
      .select({
        shop_domain: schema.shopify_shops.shop_domain,
        installed_at: schema.shopify_shops.installed_at,
        last_poll_at: schema.shopify_shops.last_poll_at,
        uninstalled_at: schema.shopify_shops.uninstalled_at,
      })
      .from(schema.shopify_shops);
    res.json({
      enabled: shopifyEnabled,
      data: shops.filter((s) => !s.uninstalled_at),
    });
  } catch (err) {
    next(err);
  }
});
