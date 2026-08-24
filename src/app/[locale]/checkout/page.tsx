import { eq } from "drizzle-orm";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { db } from "@/db";
import { addresses, cartItems, carts, listings } from "@/db/schema";
import { getSession } from "@/lib/session";
import { getDisplayCurrency } from "@/lib/currency";
import { formatMoney } from "@/lib/money";
import { CheckoutForm } from "@/components/storefront/checkout-form";

export default async function CheckoutPage() {
  const t = await getTranslations("Checkout");
  const session = await getSession();
  if (!session?.user) {
    return (
      <div className="mx-auto max-w-lg px-6 py-24">
        <Link href="/login" className="text-accent">
          {t("needAuth")}
        </Link>
      </div>
    );
  }

  const [cart] = await db.select().from(carts).where(eq(carts.userId, session.user.id)).limit(1);
  const items = cart
    ? await db
        .select({ priceVnd: listings.priceVnd, quantity: cartItems.quantity })
        .from(cartItems)
        .innerJoin(listings, eq(listings.id, cartItems.listingId))
        .where(eq(cartItems.cartId, cart.id))
    : [];
  const addressList = await db.select().from(addresses).where(eq(addresses.userId, session.user.id));
  const total = items.reduce((s, i) => s + i.priceVnd * i.quantity, 0);
  const currency = await getDisplayCurrency();

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-lg px-6 py-24">
        <Link href="/cart" className="text-accent">
          {t("title")}
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg px-6 py-16">
      <h1 className="font-display text-4xl">{t("title")}</h1>
      <p className="mt-6 text-accent">{formatMoney(total, currency)}</p>
      {addressList.length === 0 ? (
        <p className="mt-8 text-fg-muted">
          <Link href="/account/addresses" className="text-accent">
            {t("needAddress")}
          </Link>
        </p>
      ) : (
        <CheckoutForm
          sandbox={process.env.PAYMENT_SANDBOX !== "false"}
          addresses={addressList.map((a) => ({
            id: a.id,
            label: `${a.fullName} — ${a.line1}, ${a.city}`,
          }))}
        />
      )}
    </div>
  );
}
