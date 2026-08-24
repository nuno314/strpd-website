import { randomUUID } from "crypto";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import {
  addresses,
  cards,
  cartItems,
  carts,
  inventoryReservations,
  listings,
  orderItems,
  orders,
  payments,
  sellerProfiles,
} from "@/db/schema";

export async function getOrCreateCart(userId: string) {
  const [existing] = await db.select().from(carts).where(eq(carts.userId, userId)).limit(1);
  if (existing) return existing;
  const [created] = await db.insert(carts).values({ id: randomUUID(), userId }).returning();
  return created!;
}

export async function createCheckout(opts: {
  userId: string;
  addressId: string;
  provider: "sandbox" | "vnpay" | "momo";
}) {
  const [address] = await db
    .select()
    .from(addresses)
    .where(and(eq(addresses.id, opts.addressId), eq(addresses.userId, opts.userId)))
    .limit(1);
  if (!address) throw new Error("ADDRESS_NOT_FOUND");

  const [cart] = await db.select().from(carts).where(eq(carts.userId, opts.userId)).limit(1);
  if (!cart) throw new Error("CART_EMPTY");

  const rows = await db
    .select({
      item: cartItems,
      listing: listings,
      seller: sellerProfiles,
      card: cards,
    })
    .from(cartItems)
    .innerJoin(listings, eq(listings.id, cartItems.listingId))
    .innerJoin(sellerProfiles, eq(sellerProfiles.id, listings.sellerId))
    .innerJoin(cards, eq(cards.id, listings.cardId))
    .where(eq(cartItems.cartId, cart.id));

  if (rows.length === 0) throw new Error("CART_EMPTY");

  const paymentId = randomUUID();
  const grouped = new Map<string, typeof rows>();
  for (const row of rows) {
    const list = grouped.get(row.seller.id) ?? [];
    list.push(row);
    grouped.set(row.seller.id, list);
  }

  let amountVnd = 0;
  const orderIds: string[] = [];

  await db.transaction(async (tx) => {
    for (const [, group] of grouped) {
      const subtotal = group.reduce((s, r) => s + r.listing.priceVnd * r.item.quantity, 0);
      const seller = group[0]!.seller;
      const commission = Math.round((subtotal * seller.commissionBps) / 10000);
      const shipping = 0;
      amountVnd += subtotal + shipping;
      const orderId = randomUUID();
      orderIds.push(orderId);

      await tx.insert(orders).values({
        id: orderId,
        buyerId: opts.userId,
        sellerId: seller.id,
        paymentId,
        status: "pending_payment",
        subtotalVnd: subtotal,
        shippingFeeVnd: shipping,
        commissionVnd: commission,
        totalVnd: subtotal + shipping,
        shippingSnapshot: {
          fullName: address.fullName,
          phone: address.phone,
          line1: address.line1,
          ward: address.ward,
          district: address.district,
          city: address.city,
          country: address.country,
        },
      });

      for (const row of group) {
        if (row.listing.quantity < row.item.quantity) throw new Error("INSUFFICIENT_STOCK");
        const gradeLabel =
          row.listing.gradeCompany && row.listing.gradeScore
            ? `${row.listing.gradeCompany} ${row.listing.gradeScore}`
            : null;
        await tx.insert(orderItems).values({
          id: randomUUID(),
          orderId,
          listingId: row.listing.id,
          cardId: row.card.id,
          title: row.card.name,
          language: row.listing.language,
          finish: row.listing.finish,
          condition: row.listing.condition,
          gradeLabel,
          quantity: row.item.quantity,
          unitPriceVnd: row.listing.priceVnd,
          imageUrl: row.card.imageLarge,
        });
        await tx.insert(inventoryReservations).values({
          id: randomUUID(),
          listingId: row.listing.id,
          paymentId,
          quantity: row.item.quantity,
          expiresAt: new Date(Date.now() + 15 * 60 * 1000),
        });
      }
    }

    await tx.insert(payments).values({
      id: paymentId,
      userId: opts.userId,
      provider: opts.provider,
      status: "pending",
      amountVnd,
      payload: { orderIds },
    });
  });

  return { paymentId, amountVnd, orderIds };
}
