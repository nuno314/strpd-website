import { eq } from "drizzle-orm";
import { getTranslations } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { db } from "@/db";
import { orders, sellerProfiles, shipments } from "@/db/schema";
import { getSession } from "@/lib/session";
import { ShipOrderForm } from "@/components/storefront/ship-order-form";

export default async function SellerOrdersPage() {
  const session = await getSession();
  if (!session?.user) redirect("/login");
  const [profile] = await db
    .select()
    .from(sellerProfiles)
    .where(eq(sellerProfiles.userId, session.user.id))
    .limit(1);
  if (!profile || profile.status !== "approved") redirect("/seller/apply");
  const t = await getTranslations("Seller");
  const list = await db.select().from(orders).where(eq(orders.sellerId, profile.id));
  const ships = await db.select().from(shipments);

  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="font-display text-4xl">{t("orders")}</h1>
      <ul className="mt-10 space-y-8">
        {list.map((order) => {
          const shipment = ships.find((s) => s.orderId === order.id);
          return (
            <li key={order.id} className="border-b border-line pb-6">
              <p className="text-sm">
                {order.id.slice(0, 8)} · {order.status}
              </p>
              {order.status === "paid" || order.status === "packed" ? (
                <ShipOrderForm orderId={order.id} />
              ) : shipment?.trackingNumber ? (
                <p className="mt-2 text-sm text-fg-muted">
                  {shipment.carrier} {shipment.trackingNumber}
                </p>
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
