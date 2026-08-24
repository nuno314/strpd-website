import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { listings } from "@/db/schema";
import { requireApprovedSeller } from "@/lib/session";

const schema = z.object({
  language: z.string().optional(),
  finish: z.string().optional(),
  condition: z.string().optional(),
  gradingCompany: z.string().optional(),
  grade: z.string().optional(),
  priceVnd: z.number().int().min(0).optional(),
  quantity: z.number().int().min(0).optional(),
  notes: z.string().optional(),
  status: z.string().optional(),
});

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { profile } = await requireApprovedSeller();
  const { id } = await ctx.params;
  const body = schema.parse(await req.json());
  await db
    .update(listings)
    .set({
      language: body.language,
      finish: body.finish,
      condition: body.condition,
      gradeCompany: body.gradingCompany,
      gradeScore: body.grade,
      priceVnd: body.priceVnd,
      quantity: body.quantity,
      notes: body.notes,
      status: body.status,
      updatedAt: new Date(),
    })
    .where(and(eq(listings.id, id), eq(listings.sellerId, profile.id)));
  return NextResponse.json({ ok: true });
}
