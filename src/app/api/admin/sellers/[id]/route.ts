import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { sellerProfiles, user } from "@/db/schema";
import { requireAdmin } from "@/lib/session";

const schema = z.object({ status: z.enum(["approved", "rejected"]) });

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await ctx.params;
  const body = schema.parse(await req.json());
  const [profile] = await db.select().from(sellerProfiles).where(eq(sellerProfiles.id, id)).limit(1);
  if (!profile) return NextResponse.json({ error: "not_found" }, { status: 404 });
  await db.update(sellerProfiles).set({ status: body.status, updatedAt: new Date() }).where(eq(sellerProfiles.id, id));
  if (body.status === "approved") {
    await db.update(user).set({ role: "seller", updatedAt: new Date() }).where(eq(user.id, profile.userId));
  }
  return NextResponse.json({ ok: true });
}
