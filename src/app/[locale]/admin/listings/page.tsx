import { getTranslations } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { db } from "@/db";
import { listings } from "@/db/schema";
import { requireAdmin } from "@/lib/session";
import { HideListingButton } from "@/components/storefront/admin-actions";

export default async function AdminListingsPage() {
  const user = await requireAdmin().catch(() => null);
  if (!user) redirect("/login");
  const t = await getTranslations("Admin");
  const list = await db.select().from(listings).limit(100);

  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="font-display text-4xl">{t("listings")}</h1>
      <ul className="mt-10 space-y-4">
        {list.map((item) => (
          <li key={item.id} className="flex items-center justify-between border-b border-line py-3">
            <span className="text-sm">
              {item.id.slice(0, 8)} · {item.status} · {item.condition}
            </span>
            {item.status === "active" ? <HideListingButton listingId={item.id} /> : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
