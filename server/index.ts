import express from "express";
import { createServer } from "http";
import path from "path";
import { fileURLToPath } from "url";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import session from "express-session";
import rateLimit from "express-rate-limit";

import { env, corsOrigins } from "./lib/env";
import { logger } from "./lib/logger";
import { requestLogger } from "./middleware/requestLogger";
import { errorHandler } from "./middleware/errorHandler";
import { apiRouter } from "./routes";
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
  app.use(helmet());
  app.use(
    cors({
      origin: corsOrigins.length > 0 ? corsOrigins : false,
      credentials: true,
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

  // ─── Shopify non-webhook routes (OAuth, status) — JSON-parsed body ──
  app.use("/api/shopify", shopifyRouter);

  // ─── API ─────────────────────────────────────────────────────────────
  app.use("/api", apiRouter);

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
