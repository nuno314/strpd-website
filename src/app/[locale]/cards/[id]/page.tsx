import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { ListingRow } from "@/components/storefront/listing-row";
import { getDisplayCurrency } from "@/lib/currency";
import { getCardPage } from "@/lib/queries";
import { getSession } from "@/lib/session";
import { formatMoney } from "@/lib/money";

export default async function CardPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const data = await getCardPage(id);
  if (!data) notFound();
  const t = await getTranslations("Card");
  const currency = await getDisplayCurrency();
  const session = await getSession();
  const min = data.book[0]?.priceVnd ?? null;

  return (
    <div className="mx-auto grid max-w-6xl gap-16 px-6 py-16 md:grid-cols-[0.9fr_1.1fr]">
      <div className="bg-bg-elevated p-8">
        {data.card.imageLarge ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={data.card.imageLarge} alt={data.card.name} className="mx-auto max-h-[640px] object-contain" />
        ) : null}
      </div>
      <div>
        <p className="text-[11px] uppercase tracking-[0.22em] text-fg-muted">
          {data.card.setName} · {data.card.number}
          {data.card.rarity ? ` · ${data.card.rarity}` : ""}
        </p>
        <h1 className="mt-4 font-display text-5xl text-fg">{data.card.name}</h1>
        {data.card.artist ? (
          <p className="mt-3 text-sm text-fg-muted">{data.card.artist}</p>
        ) : null}
        {min != null ? (
          <p className="mt-6 text-accent">
            {t("from")} {formatMoney(min, currency)}
          </p>
        ) : null}

        <div className="mt-12">
          <div className="mb-2 hidden grid-cols-[1.4fr_0.6fr_0.7fr_0.7fr_0.8fr_0.6fr_auto] text-[10px] uppercase tracking-[0.18em] text-fg-muted md:grid">
            <span>{t("seller")}</span>
            <span>{t("language")}</span>
            <span>{t("finish")}</span>
            <span>{t("condition")}</span>
            <span>{t("price")}</span>
            <span>{t("qty")}</span>
            <span />
          </div>
          {data.book.length === 0 ? (
            <p className="border-t border-line py-8 text-fg-muted">{t("empty")}</p>
          ) : (
            data.book.map((row) => (
              <ListingRow
                key={row.id}
                listingId={row.id}
                sellerName={row.sellerName}
                language={row.language}
                finish={row.finish}
                condition={row.condition}
                grade={
                  row.gradingCompany && row.grade
                    ? `${row.gradingCompany} ${row.grade}`
                    : null
                }
                priceVnd={row.priceVnd}
                quantity={row.quantity}
                currency={currency}
                canBuy={Boolean(session?.user)}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}
