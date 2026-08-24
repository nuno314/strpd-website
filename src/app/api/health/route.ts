import { sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { user } from "@/db/schema";
import { publicAppUrl } from "@/lib/app-url";

export const dynamic = "force-dynamic";

export async function GET() {
  const payload: Record<string, string | boolean> = {
    appUrl: publicAppUrl(),
    hasDatabaseUrl: Boolean(process.env.DATABASE_URL),
    dbKind: process.env.DATABASE_URL?.startsWith("postgres")
      ? "postgres"
      : process.env.DATABASE_URL?.startsWith("pglite:")
        ? "pglite"
        : "other",
    hasAuthSecret: Boolean(process.env.BETTER_AUTH_SECRET),
    vercel: Boolean(process.env.VERCEL),
  };

  try {
    await db.execute(sql`select 1`);
    payload.db = "ok";
  } catch (error) {
    const message = error instanceof Error ? error.message : "error";
    const cause = error instanceof Error && error.cause instanceof Error ? error.cause.message : "";
    payload.db = cause ? `${message} (${cause})` : message;
  }

  try {
    await db.select({ id: user.id }).from(user).limit(1);
    payload.userTable = "ok";
  } catch (error) {
    const message = error instanceof Error ? error.message : "error";
    const cause = error instanceof Error && error.cause instanceof Error ? error.cause.message : "";
    payload.userTable = cause ? `${message} (${cause})` : message;
  }

  return NextResponse.json(payload);
}
