import { eq } from "drizzle-orm";
import { getTranslations } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { db } from "@/db";
import { addresses } from "@/db/schema";
import { getSession } from "@/lib/session";
import { AddressForm } from "@/components/storefront/address-form";

export default async function AddressesPage() {
  const session = await getSession();
  if (!session?.user) redirect("/login");
  const t = await getTranslations("Account");
  const list = await db.select().from(addresses).where(eq(addresses.userId, session.user.id));

  return (
    <div className="mx-auto max-w-lg px-6 py-16">
      <h1 className="font-display text-4xl">{t("addresses")}</h1>
      <ul className="mt-8 space-y-4 text-sm text-fg-muted">
        {list.map((a) => (
          <li key={a.id} className="border-b border-line pb-4">
            {a.fullName}, {a.phone}
            <br />
            {a.line1}, {a.ward}, {a.district}, {a.city}
          </li>
        ))}
      </ul>
      <h2 className="mt-12 text-[11px] uppercase tracking-[0.22em] text-fg-muted">{t("saveAddress")}</h2>
      <AddressForm />
    </div>
  );
}
