import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "node:path";

export default defineConfig({
  // React plugin enables the automatic JSX runtime in .tsx test files
  // (e.g. client/src/pages/Shopify.render.test.tsx). Without this,
  // vitest chokes on `<Component />` with "React is not defined".
  plugins: [react()],
  test: {
    // Default env is Node (server + pure-function tests). Client component
    // tests opt into jsdom per-file with a `// @vitest-environment jsdom`
    // pragma — keeps the fast node env for the suite majority.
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
      // Vite-prefixed vars are exposed on import.meta.env in tests too.
      // Set a stub VITE_API_URL so component effects that short-circuit
      // on a missing API URL (e.g. Shopify's status fetch) take the
      // happy path during render tests.
      VITE_API_URL: "http://localhost:3000",
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "client/src"),
      "@shared": path.resolve(__dirname, "shared"),
    },
  },
});
