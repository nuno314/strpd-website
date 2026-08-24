import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { CardTile } from "@/components/storefront/card-tile";
import { AtelierButton } from "@/components/storefront/forms";
import { getDisplayCurrency } from "@/lib/currency";
import { getFeaturedCards } from "@/lib/queries";

export default async function HomePage() {
  const t = await getTranslations("Home");
  const currency = await getDisplayCurrency();
  const featured = await getFeaturedCards();
  const hero = featured[0];

  return (
    <div>
      <section className="mx-auto grid max-w-6xl items-center gap-12 px-6 py-16 md:grid-cols-[1.1fr_0.9fr] md:py-24">
        <div>
          <p className="text-[11px] uppercase tracking-[0.28em] text-accent">{t("kicker")}</p>
          <h1 className="mt-6 max-w-xl font-display text-5xl leading-[1.05] text-fg md:text-7xl">
            {t("headline")}
          </h1>
          <p className="mt-8 max-w-md text-base leading-relaxed text-fg-muted">{t("positioning")}</p>
          <Link href="/catalog" className="mt-10 inline-block">
            <AtelierButton type="button">{t("cta")}</AtelierButton>
          </Link>
        </div>
        {hero ? (
          <Link href={`/cards/${hero.id}`} className="relative mx-auto aspect-[0.72] w-full max-w-md bg-bg-elevated">
            {hero.imageLarge ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={hero.imageLarge}
                alt={hero.name}
                className="h-full w-full object-contain p-10"
              />
            ) : null}
          </Link>
        ) : null}
      </section>

      <section className="border-t border-line">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <div className="mb-10 flex items-end justify-between">
            <h2 className="font-display text-3xl">{t("newArrivals")}</h2>
            <Link href="/catalog" className="text-[11px] uppercase tracking-[0.2em] text-fg-muted hover:text-accent">
              {t("viewAll")}
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-8 md:grid-cols-3">
            {featured.map((card) => (
              <CardTile
                key={card.id}
                href={`/cards/${card.id}`}
                name={card.name}
                setName={card.setName}
                number={card.number}
                image={card.imageLarge}
                priceVnd={card.minPrice}
                currency={currency}
              />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
