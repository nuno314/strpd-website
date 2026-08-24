import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { payouts } from "@/db/schema";
import { requireAdmin } from "@/lib/session";

const schema = z.object({ status: z.enum(["paid", "pending"]) });

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await ctx.params;
  const body = schema.parse(await req.json());
  await db
    .update(payouts)
    .set({ status: body.status, paidAt: body.status === "paid" ? new Date() : null })
    .where(eq(payouts.id, id));
  return NextResponse.json({ ok: true });
}
