import { defineConfig } from "drizzle-kit";

// drizzle-kit auto-loads .env from the project root — no need to import dotenv.
export default defineConfig({
  dialect: "postgresql",
  schema: "./server/db/schema.ts",
  out: "./server/db/migrations",
  dbCredentials: {
    url: process.env.DATABASE_URL ?? "",
  },
  strict: true,
  verbose: true,
});
