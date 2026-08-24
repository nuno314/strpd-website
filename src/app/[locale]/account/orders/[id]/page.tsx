import { and, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { db } from "@/db";
import { orderItems, orders, shipments } from "@/db/schema";
import { getSession } from "@/lib/session";
import { formatMoney } from "@/lib/money";
import { getDisplayCurrency } from "@/lib/currency";

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getSession();
  if (!session?.user) redirect("/login");
  const { id } = await params;
  const [order] = await db
    .select()
    .from(orders)
    .where(and(eq(orders.id, id), eq(orders.buyerId, session.user.id)))
    .limit(1);
  if (!order) notFound();
  const items = await db.select().from(orderItems).where(eq(orderItems.orderId, order.id));
  const [shipment] = await db.select().from(shipments).where(eq(shipments.orderId, order.id)).limit(1);
  const t = await getTranslations("Order");
  const currency = await getDisplayCurrency();

  return (
    <div className="mx-auto max-w-2xl px-6 py-16">
      <p className="text-[11px] uppercase tracking-[0.2em] text-fg-muted">{order.id}</p>
      <h1 className="mt-3 font-display text-4xl">{t(`status_${order.status}` as never)}</h1>
      <p className="mt-4 text-accent">{formatMoney(order.totalVnd, currency)}</p>
      <ul className="mt-10 divide-y divide-line">
        {items.map((item) => (
          <li key={item.id} className="flex justify-between py-4">
            <span>
              {item.title} × {item.quantity}
            </span>
            <span className="text-accent">{formatMoney(item.unitPriceVnd * item.quantity, currency)}</span>
          </li>
        ))}
      </ul>
      {shipment?.trackingNumber ? (
        <p className="mt-8 text-sm text-fg-muted">
          {shipment.carrier}: {shipment.trackingNumber}
        </p>
      ) : null}
    </div>
  );
}
