import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { drizzle as drizzlePglite } from "drizzle-orm/pglite";
import { drizzle as drizzlePg } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";
import { parseDatabaseUrl } from "./database-url";

function createDb() {
  const target = parseDatabaseUrl(process.env.DATABASE_URL);

  if (target.kind === "pglite") {
    if (process.env.VERCEL || process.env.NODE_ENV === "production") {
      throw new Error("PGlite is local-only. Set DATABASE_URL to a Postgres URL in production.");
    }
    const dataDir = path.resolve(process.cwd(), target.path);
    fs.mkdirSync(path.dirname(dataDir), { recursive: true });
    const client =
      globalThis.__strpdPglite ?? new PGlite(dataDir, { relaxedDurability: true });
    if (process.env.NODE_ENV !== "production") {
      globalThis.__strpdPglite = client;
    }
    return drizzlePglite(client, { schema });
  }

  const neonOrCloud = /neon\.tech|supabase\.co|sslmode=require/i.test(target.url);
  const client = postgres(target.url, {
    max: process.env.VERCEL ? 1 : 10,
    prepare: false,
    ssl: neonOrCloud || process.env.VERCEL ? true : undefined,
  });
  return drizzlePg(client, { schema });
}

declare global {
  var __strpdDb: ReturnType<typeof createDb> | undefined;
  var __strpdPglite: PGlite | undefined;
}

export const db = globalThis.__strpdDb ?? createDb();

if (process.env.NODE_ENV !== "production") {
  globalThis.__strpdDb = db;
}
