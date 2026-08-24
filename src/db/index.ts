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
    if (process.env.VERCEL) {
      throw new Error(
        "Vercel DATABASE_URL is still pglite. Set it to a Neon/Supabase postgresql:// URL.",
      );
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

type AppDb = ReturnType<typeof createDb>;

declare global {
  var __strpdDb: AppDb | undefined;
  var __strpdPglite: PGlite | undefined;
}

function getDb(): AppDb {
  const existing = globalThis.__strpdDb;
  if (existing) return existing;
  const created = createDb();
  if (process.env.NODE_ENV !== "production") {
    globalThis.__strpdDb = created;
  }
  return created;
}

export const db = new Proxy({} as AppDb, {
  get(_target, prop, _receiver) {
    const source = getDb() as unknown as Record<PropertyKey, unknown>;
    const value = source[prop];
    return typeof value === "function" ? value.bind(source) : value;
  },
});
