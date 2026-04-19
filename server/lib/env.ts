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

  // Shopify — Phase 11a consumes these. Optional in Phase 10.
  SHOPIFY_CLIENT_ID: z.string().optional(),
  SHOPIFY_CLIENT_SECRET: z.string().optional(),
  SHOPIFY_WEBHOOK_SECRET: z.string().optional(),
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
