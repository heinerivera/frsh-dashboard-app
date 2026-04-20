import { z } from "zod";

const EnvSchema = z.object({
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),
  PORT: z.coerce.number().int().positive().default(3000),
  DATABASE_URL: z.string().url(),
  SESSION_SECRET: z.string().min(32, "SESSION_SECRET must be ≥32 chars"),

  // Comma-separated list of allowed CORS origins; dev default below.
  ALLOWED_ORIGINS: z.string().optional(),

  // Rate limiter — 100 req/min per IP by default.
  RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(60_000),
  RATE_LIMIT_MAX: z.coerce.number().int().positive().default(100),

  // Frontend origin for OAuth post-auth redirects.
  APP_URL: z.string().url().default("http://localhost:5173"),

  // Shopify integration (Phase 11a). All four are required together:
  // without them the /api/shopify/oauth + webhook routes refuse to boot.
  // SHOPIFY_ENCRYPTION_KEY: 32 bytes hex (64 chars) — openssl rand -hex 32
  SHOPIFY_CLIENT_ID: z.string().optional(),
  SHOPIFY_CLIENT_SECRET: z.string().optional(),
  SHOPIFY_WEBHOOK_SECRET: z.string().optional(),
  SHOPIFY_ENCRYPTION_KEY: z
    .string()
    .regex(/^[0-9a-fA-F]{64}$/, "SHOPIFY_ENCRYPTION_KEY must be 32 bytes hex (64 chars)")
    .optional(),
  SHOPIFY_SCOPES: z
    .string()
    .default("read_orders,read_products,read_inventory,read_locations"),
});

function parseEnv() {
  const parsed = EnvSchema.safeParse(process.env);
  if (!parsed.success) {
    console.error(
      "Invalid environment configuration:\n" +
        parsed.error.issues
          .map((i) => `  - ${i.path.join(".")}: ${i.message}`)
          .join("\n"),
    );
    process.exit(1);
  }
  return parsed.data;
}

export const env = parseEnv();

export const corsOrigins: string[] =
  env.ALLOWED_ORIGINS?.split(",").map((s) => s.trim()).filter(Boolean) ??
  (env.NODE_ENV === "development"
    ? ["http://localhost:5173", "http://localhost:3000", "http://127.0.0.1:5173"]
    : []);

// Shopify is "enabled" only when all four secrets are present. The OAuth +
// webhook routes check this flag and 503 if they're hit without it — useful
// for dev environments that don't want Shopify wired up.
export const shopifyEnabled =
  !!env.SHOPIFY_CLIENT_ID &&
  !!env.SHOPIFY_CLIENT_SECRET &&
  !!env.SHOPIFY_WEBHOOK_SECRET &&
  !!env.SHOPIFY_ENCRYPTION_KEY;

if (
  !shopifyEnabled &&
  (env.SHOPIFY_CLIENT_ID ||
    env.SHOPIFY_CLIENT_SECRET ||
    env.SHOPIFY_WEBHOOK_SECRET ||
    env.SHOPIFY_ENCRYPTION_KEY)
) {
  // Partial config is dangerous — fail loud.
  throw new Error(
    "Shopify env vars are partially set. Set all of SHOPIFY_CLIENT_ID, " +
      "SHOPIFY_CLIENT_SECRET, SHOPIFY_WEBHOOK_SECRET, SHOPIFY_ENCRYPTION_KEY " +
      "or none of them.",
  );
}
