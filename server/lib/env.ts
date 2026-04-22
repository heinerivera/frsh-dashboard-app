import { z } from "zod";

// Treat `FOO=` (empty string) as unset. Convenient for test harnesses that
// want to explicitly blank a var without triggering `.regex()` validation.
const emptyToUndefined = (v: unknown) => (v === "" ? undefined : v);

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
  SHOPIFY_CLIENT_ID: z.preprocess(emptyToUndefined, z.string().optional()),
  SHOPIFY_CLIENT_SECRET: z.preprocess(emptyToUndefined, z.string().optional()),
  SHOPIFY_WEBHOOK_SECRET: z.preprocess(emptyToUndefined, z.string().optional()),
  SHOPIFY_ENCRYPTION_KEY: z.preprocess(
    emptyToUndefined,
    z
      .string()
      .regex(
        /^[0-9a-fA-F]{64}$/,
        "SHOPIFY_ENCRYPTION_KEY must be 32 bytes hex (64 chars)",
      )
      .optional(),
  ),
  SHOPIFY_SCOPES: z
    .string()
    .default("read_orders,read_products,read_inventory,read_locations"),

  // Clerk auth (Phase 12). When unset the API runs without auth — useful
  // for local dev + demo mode but must be set in prod.
  // @clerk/express needs BOTH the secret and the publishable key; we read
  // the pk from VITE_CLERK_PUBLISHABLE_KEY too so there's only one copy
  // to paste in .env.
  CLERK_SECRET_KEY: z.preprocess(emptyToUndefined, z.string().optional()),
  CLERK_PUBLISHABLE_KEY: z.preprocess(emptyToUndefined, z.string().optional()),
  VITE_CLERK_PUBLISHABLE_KEY: z.preprocess(emptyToUndefined, z.string().optional()),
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

// Dev allowlist covers the ports Vite is likely to land on:
//   - 5173 (Vite's own default)
//   - 3000 (our vite.config.ts override — same-origin when API is elsewhere)
//   - 3001 (fallback when 3000 is taken by the API, since strictPort: false
//     in vite.config.ts lets Vite bump to the next free port)
// Plus the 127.0.0.1 aliases so Safari/curl variants work too. In
// production this falls back to [] unless ALLOWED_ORIGINS is set explicitly.
export const corsOrigins: string[] =
  env.ALLOWED_ORIGINS?.split(",").map((s) => s.trim()).filter(Boolean) ??
  (env.NODE_ENV === "development"
    ? [
        "http://localhost:5173",
        "http://localhost:3000",
        "http://localhost:3001",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:3001",
      ]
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

// Normalize: prefer CLERK_PUBLISHABLE_KEY, fall back to VITE_ prefix so the
// user only has to paste the publishable key once into .env.
export const clerkPublishableKey =
  env.CLERK_PUBLISHABLE_KEY ?? env.VITE_CLERK_PUBLISHABLE_KEY;

// Clerk auth is enabled only when BOTH keys are present. When disabled
// every /api/* route is unauthenticated (dev convenience). Production deploys
// must set CLERK_SECRET_KEY + a publishable key.
export const clerkEnabled = !!env.CLERK_SECRET_KEY && !!clerkPublishableKey;

if (!clerkEnabled && (env.CLERK_SECRET_KEY || clerkPublishableKey)) {
  throw new Error(
    "Clerk env vars are partially set. Provide both CLERK_SECRET_KEY and " +
      "a publishable key (CLERK_PUBLISHABLE_KEY or VITE_CLERK_PUBLISHABLE_KEY), " +
      "or leave all blank to disable auth.",
  );
}
