import { eq } from "drizzle-orm";
import { getTranslations } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { db } from "@/db";
import { payouts, sellerProfiles } from "@/db/schema";
import { getSession } from "@/lib/session";
import { formatMoney } from "@/lib/money";
import { getDisplayCurrency } from "@/lib/currency";

export default async function SellerPayoutsPage() {
  const session = await getSession();
  if (!session?.user) redirect("/login");
  const [profile] = await db
    .select()
    .from(sellerProfiles)
    .where(eq(sellerProfiles.userId, session.user.id))
    .limit(1);
  if (!profile || profile.status !== "approved") redirect("/seller/apply");
  const t = await getTranslations("Seller");
  const list = await db.select().from(payouts).where(eq(payouts.sellerId, profile.id));
  const currency = await getDisplayCurrency();

  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="font-display text-4xl">{t("payouts")}</h1>
      <ul className="mt-10 divide-y divide-line">
        {list.map((p) => (
          <li key={p.id} className="flex justify-between py-4">
            <span>
              {p.status} · {p.id.slice(0, 8)}
            </span>
            <span className="text-accent">{formatMoney(p.amountVnd, currency)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
