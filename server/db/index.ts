import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

// Lazy connection — demo mode (no DATABASE_URL) still boots the dev server
// without a Postgres dependency. Calling getDb() without DATABASE_URL throws.
let client: ReturnType<typeof postgres> | null = null;
let db: ReturnType<typeof drizzle<typeof schema>> | null = null;

export function getDb() {
  if (db) return db;

  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      "DATABASE_URL is not set. Set it in .env or run in demo mode without the API.",
    );
  }

  client = postgres(url, { max: 10, prepare: false });
  db = drizzle(client, { schema });
  return db;
}

export function hasDb() {
  return !!process.env.DATABASE_URL;
}

export async function closeDb() {
  if (client) {
    await client.end();
    client = null;
    db = null;
  }
}

export { schema };
