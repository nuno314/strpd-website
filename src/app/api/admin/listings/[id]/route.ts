import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { listings } from "@/db/schema";
import { requireAdmin } from "@/lib/session";

const schema = z.object({ status: z.string() });

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await ctx.params;
  const body = schema.parse(await req.json());
  await db.update(listings).set({ status: body.status, updatedAt: new Date() }).where(eq(listings.id, id));
  return NextResponse.json({ ok: true });
}
