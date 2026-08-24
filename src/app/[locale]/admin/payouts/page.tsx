import { getTranslations } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { db } from "@/db";
import { payouts } from "@/db/schema";
import { requireAdmin } from "@/lib/session";
import { formatMoney } from "@/lib/money";
import { getDisplayCurrency } from "@/lib/currency";
import { MarkPayoutPaidButton } from "@/components/storefront/admin-actions";

export default async function AdminPayoutsPage() {
  const user = await requireAdmin().catch(() => null);
  if (!user) redirect("/login");
  const t = await getTranslations("Admin");
  const list = await db.select().from(payouts);
  const currency = await getDisplayCurrency();

  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="font-display text-4xl">{t("payouts")}</h1>
      <ul className="mt-10 space-y-4">
        {list.map((p) => (
          <li key={p.id} className="flex items-center justify-between border-b border-line py-3">
            <span>
              {p.status} · {formatMoney(p.amountVnd, currency)}
            </span>
            {p.status === "pending" ? <MarkPayoutPaidButton payoutId={p.id} /> : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
