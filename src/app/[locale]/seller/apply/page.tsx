import { eq } from "drizzle-orm";
import { getTranslations } from "next-intl/server";
import { Link, redirect } from "@/i18n/navigation";
import { db } from "@/db";
import { sellerProfiles } from "@/db/schema";
import { getSession } from "@/lib/session";
import { SellerApplyForm } from "@/components/storefront/seller-apply-form";

export default async function SellerApplyPage() {
  const session = await getSession();
  if (!session?.user) redirect("/login");
  const t = await getTranslations("Seller");
  const [profile] = await db
    .select()
    .from(sellerProfiles)
    .where(eq(sellerProfiles.userId, session.user.id))
    .limit(1);

  return (
    <div className="mx-auto max-w-lg px-6 py-16">
      <h1 className="font-display text-4xl">{t("applyTitle")}</h1>
      {profile ? (
        <p className="mt-8 text-fg-muted">
          {profile.status === "approved" ? (
            <Link href="/seller" className="text-accent">
              {t("listings")}
            </Link>
          ) : (
            t("pending")
          )}
        </p>
      ) : (
        <SellerApplyForm />
      )}
    </div>
  );
}
