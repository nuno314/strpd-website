import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { z } from "zod";
import { db } from "@/db";
import { listings } from "@/db/schema";
import { requireApprovedSeller } from "@/lib/session";

const schema = z.object({
  cardId: z.string(),
  language: z.string().default("EN"),
  finish: z.string().default("nonholo"),
  condition: z.string().default("NM"),
  gradingCompany: z.string().optional(),
  grade: z.string().optional(),
  priceVnd: z.number().int().min(0),
  quantity: z.number().int().min(0),
  notes: z.string().optional(),
});

export async function POST(req: Request) {
  const { profile } = await requireApprovedSeller();
  const body = schema.parse(await req.json());
  const [row] = await db
    .insert(listings)
    .values({
      id: randomUUID(),
      sellerId: profile.id,
      cardId: body.cardId,
      language: body.language,
      finish: body.finish,
      condition: body.condition,
      gradeCompany: body.gradingCompany || null,
      gradeScore: body.grade || null,
      priceVnd: body.priceVnd,
      quantity: body.quantity,
      notes: body.notes,
      status: "active",
    })
    .returning();
  return NextResponse.json(row);
}
