import express from "express";
import { createServer } from "http";
import path from "path";
import { fileURLToPath } from "url";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import session from "express-session";
import rateLimit from "express-rate-limit";
import { clerkMiddleware } from "@clerk/express";

import { env, corsOrigins, clerkEnabled, clerkPublishableKey } from "./lib/env";
import { logger } from "./lib/logger";
import { requestLogger } from "./middleware/requestLogger";
import { errorHandler } from "./middleware/errorHandler";
import { requireAuth } from "./middleware/auth";
import { apiRouter, healthRouter, authRouter } from "./routes";
import { ApiError, notFound } from "./lib/errors";
import {
  shopifyRouter,
  webhookRouter as shopifyWebhookRouter,
  startShopifyPoll,
} from "./integrations/shopify";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const server = createServer(app);

  // ─── Security + observability ────────────────────────────────────────
  app.set("trust proxy", 1);
  // Clerk loads its JS SDK from *.clerk.accounts.dev (dev instance) and
  // *.clerk.com (prod), and makes XHRs back to the same origins. Profile
  // images + our CloudFront-hosted favicon need `img-src https:`. Clerk's
  // SDK also spawns a web worker, so `worker-src blob:`.
  app.use(
    helmet({
      contentSecurityPolicy: {
        useDefaults: true,
        directives: {
          scriptSrc: [
            "'self'",
            "https://*.clerk.accounts.dev",
            "https://*.clerk.com",
          ],
          connectSrc: [
            "'self'",
            "https://*.clerk.accounts.dev",
            "https://*.clerk.com",
          ],
          imgSrc: ["'self'", "data:", "https:"],
          workerSrc: ["'self'", "blob:"],
        },
      },
    }),
  );
  // CORS — explicit allowedHeaders so browser preflights accept the
  // `Authorization` bearer token the SPA sends from a different origin
  // in dev (Vite on :3001, API on :3000). `optionsSuccessStatus: 204`
  // keeps the preflight response tidy. `credentials: true` is required
  // for the Clerk session cookie path.
  app.use(
    cors({
      origin: corsOrigins.length > 0 ? corsOrigins : false,
      credentials: true,
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
      allowedHeaders: [
        "Authorization",
        "Content-Type",
        "X-Requested-With",
        "X-Shopify-Hmac-Sha256",
        "X-Shopify-Topic",
        "X-Shopify-Shop-Domain",
      ],
      optionsSuccessStatus: 204,
      maxAge: 600,
    }),
  );
  app.use(requestLogger);

  // ─── Rate limit: only the API. Static assets bypass. ─────────────────
  app.use(
    "/api",
    rateLimit({
      windowMs: env.RATE_LIMIT_WINDOW_MS,
      max: env.RATE_LIMIT_MAX,
      standardHeaders: "draft-7",
      legacyHeaders: false,
    }),
  );

  // ─── Shopify webhook router (raw-body) MUST mount before json parser ─
  // HMAC verification needs the raw bytes Shopify signed. Any downstream
  // JSON body parser would consume the stream before we can verify.
  app.use("/api/shopify/webhook", shopifyWebhookRouter);

  // ─── Body parsers + cookies + session ────────────────────────────────
  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: true, limit: "1mb" }));
  app.use(cookieParser());
  app.use(
    session({
      secret: env.SESSION_SECRET,
      resave: false,
      saveUninitialized: false,
      cookie: {
        httpOnly: true,
        sameSite: "lax",
        secure: env.NODE_ENV === "production",
        maxAge: 7 * 24 * 60 * 60 * 1000,
      },
    }),
  );

  // ─── Clerk auth: populates req.auth from Authorization Bearer or
  //     session cookie. No-op when Clerk isn't configured.
  // Wrapped so a malformed token (JWT decode throw) degrades to
  // "unauthenticated" instead of 500 — requireAuth then returns 401.
  if (clerkEnabled) {
    const clerkMw = clerkMiddleware({
      secretKey: env.CLERK_SECRET_KEY,
      publishableKey: clerkPublishableKey,
    });
    app.use((req, res, next) => {
      // Intercept both sync-throws-via-rejection AND explicit next(err).
      const wrappedNext = (err?: unknown) => {
        if (err) {
          logger.warn(
            { err: (err as Error).message },
            "clerk middleware failed; treating as unauthenticated",
          );
          return next(); // continue without auth; requireAuth will 401
        }
        next();
      };
      Promise.resolve(clerkMw(req, res, wrappedNext)).catch((err) => {
        logger.warn(
          { err: err?.message },
          "clerk middleware threw; treating as unauthenticated",
        );
        next();
      });
    });
  }

  // ─── Public routes (no auth) ─────────────────────────────────────────
  app.use("/api/health", healthRouter);
  app.use("/api/auth", authRouter);

  // ─── Shopify OAuth + status — requireAuth (role check is per-route). ─
  // Needs session cookie for CSRF nonce, which is already mounted above.
  app.use("/api/shopify", requireAuth, shopifyRouter);

  // ─── API — all other routes require auth ─────────────────────────────
  app.use("/api", requireAuth, apiRouter);

  // ─── Static SPA fallback (production) ────────────────────────────────
  // In dev the Vite server serves the client on 5173; this path only
  // applies when bundling for production via `pnpm build && pnpm start`.
  const staticPath =
    env.NODE_ENV === "production"
      ? path.resolve(__dirname, "public")
      : path.resolve(__dirname, "..", "dist", "public");
  app.use(express.static(staticPath));

  app.get("*", (req, res, next) => {
    if (req.path.startsWith("/api")) {
      next(notFound(`No such API route: ${req.path}`));
      return;
    }
    res.sendFile(path.join(staticPath, "index.html"), (err) => {
      // If the SPA bundle isn't built (pure-API dev mode), return 404.
      if (err) next(new ApiError(404, "Client bundle not found"));
    });
  });

  // Error handler is always last.
  app.use(errorHandler);

  server.listen(env.PORT, () => {
    logger.info(
      { port: env.PORT, env: env.NODE_ENV },
      `FRSH API listening on http://localhost:${env.PORT}/`,
    );
    startShopifyPoll();
  });
}

startServer().catch((err) => {
  logger.error({ err }, "server failed to start");
  process.exit(1);
});
