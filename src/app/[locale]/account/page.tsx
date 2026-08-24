import { eq } from "drizzle-orm";
import { getTranslations } from "next-intl/server";
import { Link, redirect } from "@/i18n/navigation";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { getSession } from "@/lib/session";
import { formatMoney } from "@/lib/money";
import { getDisplayCurrency } from "@/lib/currency";
import { LogoutButton } from "@/components/storefront/logout-button";

export default async function AccountPage() {
  const session = await getSession();
  if (!session?.user) redirect("/login");
  const t = await getTranslations("Account");
  const list = await db
    .select()
    .from(orders)
    .where(eq(orders.buyerId, session.user.id));
  const currency = await getDisplayCurrency();

  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <div className="flex items-start justify-between gap-6">
        <div>
          <h1 className="font-display text-4xl">{t("title")}</h1>
          <p className="mt-2 text-sm text-fg-muted">{session.user.email}</p>
        </div>
        <LogoutButton />
      </div>
      <div className="mt-8 flex gap-6 text-[11px] uppercase tracking-[0.18em]">
        <Link href="/account/addresses" className="text-accent">
          {t("addresses")}
        </Link>
        <Link href="/seller/apply" className="text-fg-muted hover:text-fg">
          {t("orders")}
        </Link>
      </div>
      <h2 className="mt-12 text-[11px] uppercase tracking-[0.22em] text-fg-muted">{t("orders")}</h2>
      {list.length === 0 ? (
        <p className="mt-6 text-fg-muted">{t("noOrders")}</p>
      ) : (
        <ul className="mt-6 divide-y divide-line">
          {list.map((order) => (
            <li key={order.id} className="flex items-center justify-between py-4">
              <Link href={`/account/orders/${order.id}`} className="hover:text-accent">
                {order.id.slice(0, 8)} · {order.status}
              </Link>
              <span className="text-accent">{formatMoney(order.totalVnd, currency)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
