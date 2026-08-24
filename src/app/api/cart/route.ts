import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { randomUUID } from "crypto";
import { z } from "zod";
import { db } from "@/db";
import { cartItems, listings } from "@/db/schema";
import { getSession } from "@/lib/session";
import { getOrCreateCart } from "@/lib/checkout";
import { clientIp, rateLimit } from "@/lib/rate-limit";

const addSchema = z.object({
  listingId: z.string(),
  quantity: z.number().int().min(1).default(1),
});

const patchSchema = z.object({
  itemId: z.string(),
  quantity: z.number().int().min(0),
});

export async function POST(req: Request) {
  const limited = await rateLimit(`${clientIp(req)}:cart`, 60, 60_000);
  if (!limited.success) return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  const session = await getSession();
  if (!session?.user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const body = addSchema.parse(await req.json());
  const [listing] = await db.select().from(listings).where(eq(listings.id, body.listingId)).limit(1);
  if (!listing || listing.status !== "active" || listing.quantity < body.quantity) {
    return NextResponse.json({ error: "unavailable" }, { status: 400 });
  }
  const cart = await getOrCreateCart(session.user.id);
  const [existing] = await db
    .select()
    .from(cartItems)
    .where(and(eq(cartItems.cartId, cart.id), eq(cartItems.listingId, body.listingId)))
    .limit(1);
  if (existing) {
    await db
      .update(cartItems)
      .set({ quantity: existing.quantity + body.quantity })
      .where(eq(cartItems.id, existing.id));
  } else {
    await db.insert(cartItems).values({
      id: randomUUID(),
      cartId: cart.id,
      listingId: body.listingId,
      quantity: body.quantity,
    });
  }
  return NextResponse.json({ ok: true });
}

export async function PATCH(req: Request) {
  const session = await getSession();
  if (!session?.user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const body = patchSchema.parse(await req.json());
  if (body.quantity <= 0) {
    await db.delete(cartItems).where(eq(cartItems.id, body.itemId));
  } else {
    await db.update(cartItems).set({ quantity: body.quantity }).where(eq(cartItems.id, body.itemId));
  }
  return NextResponse.json({ ok: true });
}
