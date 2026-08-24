import path from "node:path";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import { isPostgresUrl } from "./database-url";

export async function ensurePostgresSchema() {
  const url = process.env.DATABASE_URL?.trim() ?? "";
  if (!isPostgresUrl(url)) return;

  const client = postgres(url, {
    max: 1,
    prepare: false,
    ssl:
      /neon\.tech|supabase\.co|sslmode=require/i.test(url) || process.env.VERCEL
        ? true
        : undefined,
  });

  try {
    await migrate(drizzle(client), {
      migrationsFolder: path.join(process.cwd(), "drizzle"),
    });
  } finally {
    await client.end({ timeout: 10 });
  }
}
