import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { z } from "zod";
import { db } from "@/db";
import { sellerProfiles } from "@/db/schema";
import { getSession } from "@/lib/session";

const schema = z.object({
  displayName: z.string().min(2),
  phone: z.string().min(8),
  bankName: z.string().min(2),
  bankAccount: z.string().min(4),
  accountName: z.string().min(2),
});

export async function POST(req: Request) {
  const session = await getSession();
  if (!session?.user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const body = schema.parse(await req.json());
  await db.insert(sellerProfiles).values({
    id: randomUUID(),
    userId: session.user.id,
    displayName: body.displayName,
    phone: body.phone,
    bankName: body.bankName,
    bankAccount: body.bankAccount,
    bankHolder: body.accountName,
    status: "pending",
  });
  return NextResponse.json({ ok: true });
}
