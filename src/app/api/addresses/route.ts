import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { z } from "zod";
import { db } from "@/db";
import { addresses } from "@/db/schema";
import { getSession } from "@/lib/session";

const schema = z.object({
  fullName: z.string().min(2),
  phone: z.string().min(8),
  line1: z.string().min(3),
  ward: z.string().optional(),
  district: z.string().optional(),
  city: z.string().min(2),
});

export async function POST(req: Request) {
  const session = await getSession();
  if (!session?.user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const body = schema.parse(await req.json());
  await db.insert(addresses).values({
    id: randomUUID(),
    userId: session.user.id,
    fullName: body.fullName,
    phone: body.phone,
    line1: body.line1,
    ward: body.ward,
    district: body.district,
    city: body.city,
    isDefault: true,
  });
  return NextResponse.json({ ok: true });
}
