import { eq } from "drizzle-orm";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { db } from "@/db";
import { cartItems, carts, listings, sellerProfiles, cards } from "@/db/schema";
import { getSession } from "@/lib/session";
import { getDisplayCurrency } from "@/lib/currency";
import { formatMoney } from "@/lib/money";
import { AtelierButton } from "@/components/storefront/forms";
import { CartControls } from "@/components/storefront/cart-controls";

export default async function CartPage() {
  const t = await getTranslations("Cart");
  const session = await getSession();
  if (!session?.user) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-24">
        <h1 className="font-display text-4xl">{t("title")}</h1>
        <p className="mt-6 text-fg-muted">
          <Link href="/login" className="text-accent">
            {t("empty")}
          </Link>
        </p>
      </div>
    );
  }

  const [cart] = await db.select().from(carts).where(eq(carts.userId, session.user.id)).limit(1);
  const rows = cart
    ? await db
        .select({
          itemId: cartItems.id,
          quantity: cartItems.quantity,
          listingId: listings.id,
          priceVnd: listings.priceVnd,
          language: listings.language,
          condition: listings.condition,
          sellerName: sellerProfiles.displayName,
          cardName: cards.name,
          image: cards.imageSmall,
        })
        .from(cartItems)
        .innerJoin(listings, eq(listings.id, cartItems.listingId))
        .innerJoin(sellerProfiles, eq(sellerProfiles.id, listings.sellerId))
        .innerJoin(cards, eq(cards.id, listings.cardId))
        .where(eq(cartItems.cartId, cart.id))
    : [];

  const total = rows.reduce((s, r) => s + r.priceVnd * r.quantity, 0);
  const currency = await getDisplayCurrency();

  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="font-display text-4xl">{t("title")}</h1>
      {rows.length === 0 ? (
        <p className="mt-10 text-fg-muted">{t("empty")}</p>
      ) : (
        <div className="mt-10 space-y-8">
          {rows.map((row) => (
            <div key={row.itemId} className="flex gap-6 border-b border-line pb-6">
              {row.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={row.image} alt="" className="h-28 w-20 object-contain" />
              ) : null}
              <div className="flex-1">
                <p className="font-display text-2xl">{row.cardName}</p>
                <p className="mt-1 text-[11px] uppercase tracking-[0.16em] text-fg-muted">
                  {t("seller")}: {row.sellerName} · {row.language} · {row.condition}
                </p>
                <p className="mt-3 text-accent">{formatMoney(row.priceVnd, currency)}</p>
                <CartControls itemId={row.itemId} quantity={row.quantity} />
              </div>
            </div>
          ))}
          <div className="flex items-center justify-between">
            <p className="text-accent">{formatMoney(total, currency)}</p>
            <Link href="/checkout">
              <AtelierButton type="button">{t("checkout")}</AtelierButton>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
