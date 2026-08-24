import { eq } from "drizzle-orm";
import { getTranslations } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { db } from "@/db";
import { sellerProfiles } from "@/db/schema";
import { requireAdmin } from "@/lib/session";
import { AdminSellerActions } from "@/components/storefront/admin-actions";

export default async function AdminSellersPage() {
  const user = await requireAdmin().catch(() => null);
  if (!user) redirect("/login");
  const t = await getTranslations("Admin");
  const pending = await db.select().from(sellerProfiles).where(eq(sellerProfiles.status, "pending"));
  const all = await db.select().from(sellerProfiles);

  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="font-display text-4xl">{t("sellers")}</h1>
      <ul className="mt-10 space-y-6">
        {(pending.length ? pending : all).map((s) => (
          <li key={s.id} className="flex items-center justify-between border-b border-line pb-4">
            <div>
              <p>{s.displayName}</p>
              <p className="text-sm text-fg-muted">{s.status}</p>
            </div>
            {s.status === "pending" ? <AdminSellerActions sellerId={s.id} /> : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
