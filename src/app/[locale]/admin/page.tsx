import { getTranslations } from "next-intl/server";
import { Link, redirect } from "@/i18n/navigation";
import { requireAdmin } from "@/lib/session";

export default async function AdminHomePage() {
  const user = await requireAdmin().catch(() => null);
  if (!user) redirect("/login");
  const t = await getTranslations("Admin");

  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="font-display text-4xl">{t("title")}</h1>
      <nav className="mt-10 flex flex-col gap-4 text-[12px] uppercase tracking-[0.2em]">
        <Link href="/admin/sellers" className="hover:text-accent">
          {t("sellers")}
        </Link>
        <Link href="/admin/listings" className="hover:text-accent">
          {t("listings")}
        </Link>
        <Link href="/admin/payouts" className="hover:text-accent">
          {t("payouts")}
        </Link>
      </nav>
    </div>
  );
}
