import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  test: {
    // Pure-function tests only in this phase; no DOM env needed.
    // Switch to "jsdom" + add jsdom dep once we write component tests.
    environment: "node",
    globals: true,
    // Test-only env so server/lib/env.ts's Zod validation doesn't exit
    // the process on import. Safe because tests don't open real
    // network/DB connections — anything that would is either mocked or
    // gated behind an explicit integration-test script.
    env: {
      NODE_ENV: "test",
      DATABASE_URL: "postgres://postgres:dev@localhost:5432/frsh_test",
      SESSION_SECRET: "vitest_session_secret_at_least_32_chars_long_placeholder",
      // Override any real .env values — tests run Clerk-disabled so they
      // exercise the pass-through / fail-closed paths.
      CLERK_SECRET_KEY: "",
      CLERK_PUBLISHABLE_KEY: "",
      VITE_CLERK_PUBLISHABLE_KEY: "",
      SHOPIFY_CLIENT_ID: "",
      SHOPIFY_CLIENT_SECRET: "",
      SHOPIFY_WEBHOOK_SECRET: "",
      SHOPIFY_ENCRYPTION_KEY: "",
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "client/src"),
      "@shared": path.resolve(__dirname, "shared"),
    },
  },
});
