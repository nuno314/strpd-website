import { eq } from "drizzle-orm";
import { getTranslations } from "next-intl/server";
import { Link, redirect } from "@/i18n/navigation";
import { db } from "@/db";
import { listings, sellerProfiles } from "@/db/schema";
import { getSession } from "@/lib/session";

export default async function SellerHomePage() {
  const session = await getSession();
  if (!session?.user) redirect("/login");
  const [profile] = await db
    .select()
    .from(sellerProfiles)
    .where(eq(sellerProfiles.userId, session.user.id))
    .limit(1);
  if (!profile || profile.status !== "approved") redirect("/seller/apply");
  const t = await getTranslations("Seller");
  const list = await db.select().from(listings).where(eq(listings.sellerId, profile.id));

  return (
    <div className="mx-auto max-w-4xl px-6 py-16">
      <div className="flex items-end justify-between">
        <h1 className="font-display text-4xl">{profile.displayName}</h1>
        <Link href="/seller/listings/new" className="text-[11px] uppercase tracking-[0.2em] text-accent">
          {t("newListing")}
        </Link>
      </div>
      <nav className="mt-8 flex gap-6 text-[11px] uppercase tracking-[0.18em] text-fg-muted">
        <Link href="/seller/orders" className="hover:text-fg">
          {t("orders")}
        </Link>
        <Link href="/seller/payouts" className="hover:text-fg">
          {t("payouts")}
        </Link>
      </nav>
      <ul className="mt-10 divide-y divide-line">
        {list.map((item) => (
          <li key={item.id} className="flex items-center justify-between py-4">
            <Link href={`/seller/listings/${item.id}`} className="hover:text-accent">
              {item.language} · {item.condition} · {item.quantity}
            </Link>
            <span className="text-fg-muted">{item.status}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
