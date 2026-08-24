import { db } from "@/db";
import { cards, listings, orderItems, orders, payments } from "@/db/schema";
import { and, eq, sql } from "drizzle-orm";
import { enqueuePaymentJob } from "@/lib/queue";

export async function settlePayment(paymentId: string) {
  const [payment] = await db
    .select()
    .from(payments)
    .where(eq(payments.id, paymentId))
    .limit(1);
  if (!payment) return { ok: false as const, reason: "missing" };
  if (payment.status === "paid") return { ok: true as const, idempotent: true };

  await db.transaction(async (tx) => {
    const related = await tx
      .select()
      .from(orders)
      .where(eq(orders.paymentId, paymentId));

    for (const order of related) {
      const items = await tx
        .select()
        .from(orderItems)
        .where(eq(orderItems.orderId, order.id));
      for (const item of items) {
        if (!item.listingId) continue;
        const [listing] = await tx
          .select()
          .from(listings)
          .where(eq(listings.id, item.listingId))
          .limit(1);
        if (!listing || listing.quantity < item.quantity) {
          throw new Error("INSUFFICIENT_STOCK");
        }
        const remaining = listing.quantity - item.quantity;
        await tx
          .update(listings)
          .set({
            quantity: remaining,
            status: remaining <= 0 ? "sold_out" : listing.status,
            updatedAt: new Date(),
          })
          .where(and(eq(listings.id, listing.id), sql`${listings.quantity} >= ${item.quantity}`));
      }
      await tx
        .update(orders)
        .set({ status: "paid", updatedAt: new Date() })
        .where(eq(orders.id, order.id));
    }

    await tx
      .update(payments)
      .set({ status: "paid", updatedAt: new Date() })
      .where(eq(payments.id, paymentId));
  });

  await enqueuePaymentJob(paymentId).catch(() => false);
  return { ok: true as const, idempotent: false };
}

export { cards };
