import { and, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { db } from "@/db";
import { cards, listings, sellerProfiles } from "@/db/schema";
import { getSession } from "@/lib/session";
import { ListingForm } from "@/components/storefront/listing-form";

export default async function EditListingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getSession();
  if (!session?.user) redirect("/login");
  const [profile] = await db
    .select()
    .from(sellerProfiles)
    .where(eq(sellerProfiles.userId, session.user.id))
    .limit(1);
  if (!profile || profile.status !== "approved") redirect("/seller/apply");
  const { id } = await params;
  const [listing] = await db
    .select()
    .from(listings)
    .where(and(eq(listings.id, id), eq(listings.sellerId, profile.id)))
    .limit(1);
  if (!listing) notFound();
  const t = await getTranslations("Seller");
  const cardList = await db
    .select({ id: cards.id, name: cards.name, number: cards.number })
    .from(cards)
    .limit(200);

  return (
    <div className="mx-auto max-w-lg px-6 py-16">
      <h1 className="font-display text-4xl">{t("listings")}</h1>
      <ListingForm cards={cardList} listing={listing} />
    </div>
  );
}
