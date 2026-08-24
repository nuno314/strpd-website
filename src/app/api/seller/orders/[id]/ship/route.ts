import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { randomUUID } from "crypto";
import { z } from "zod";
import { db } from "@/db";
import { orders, payouts, shipments } from "@/db/schema";
import { requireApprovedSeller } from "@/lib/session";

const schema = z.object({
  carrier: z.string().min(2),
  trackingNumber: z.string().min(3),
});

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { profile } = await requireApprovedSeller();
  const { id } = await ctx.params;
  const body = schema.parse(await req.json());
  const [order] = await db
    .select()
    .from(orders)
    .where(and(eq(orders.id, id), eq(orders.sellerId, profile.id)))
    .limit(1);
  if (!order) return NextResponse.json({ error: "not_found" }, { status: 404 });

  await db.insert(shipments).values({
    id: randomUUID(),
    orderId: order.id,
    carrier: body.carrier,
    trackingNumber: body.trackingNumber,
    status: "shipped",
    shippedAt: new Date(),
  });
  await db.update(orders).set({ status: "shipped", updatedAt: new Date() }).where(eq(orders.id, id));
  await db.insert(payouts).values({
    id: randomUUID(),
    sellerId: profile.id,
    orderId: order.id,
    amountVnd: order.totalVnd - order.commissionVnd,
    status: "pending",
  });
  return NextResponse.json({ ok: true });
}
