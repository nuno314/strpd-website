import { getTranslations } from "next-intl/server";
import { CardTile } from "@/components/storefront/card-tile";
import { getDisplayCurrency } from "@/lib/currency";
import { getSets, searchCards } from "@/lib/queries";
import { Link } from "@/i18n/navigation";

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const sp = await searchParams;
  const t = await getTranslations("Catalog");
  const currency = await getDisplayCurrency();
  const [items, setList] = await Promise.all([
    searchCards({
      q: sp.q,
      setId: sp.set,
      language: sp.language,
      condition: sp.condition,
      sort: sp.sort,
    }),
    getSets(),
  ]);

  function href(next: Record<string, string | undefined>) {
    const params = new URLSearchParams();
    const merged = { ...sp, ...next };
    for (const [k, v] of Object.entries(merged)) {
      if (v) params.set(k, v);
    }
    const qs = params.toString();
    return qs ? `/catalog?${qs}` : "/catalog";
  }

  return (
    <div className="mx-auto grid max-w-6xl gap-12 px-6 py-14 md:grid-cols-[220px_1fr]">
      <aside className="space-y-8 text-sm">
        <h1 className="font-display text-4xl">{t("title")}</h1>
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-fg-muted">{t("set")}</p>
          <div className="mt-3 flex flex-col gap-2 text-fg-muted">
            <Link href={href({ set: undefined })} className={!sp.set ? "text-fg" : "hover:text-fg"}>
              {t("allSets")}
            </Link>
            {setList.map((s) => (
              <Link
                key={s.id}
                href={href({ set: s.id })}
                className={sp.set === s.id ? "text-fg" : "hover:text-fg"}
              >
                {s.name}
              </Link>
            ))}
          </div>
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-fg-muted">{t("language")}</p>
          <div className="mt-3 flex flex-col gap-2 text-fg-muted">
            {["", "EN", "JP", "KR", "ZH"].map((lang) => (
              <Link
                key={lang || "all"}
                href={href({ language: lang || undefined })}
                className={(sp.language || "") === lang ? "text-fg" : "hover:text-fg"}
              >
                {lang || t("allLanguages")}
              </Link>
            ))}
          </div>
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-fg-muted">{t("condition")}</p>
          <div className="mt-3 flex flex-col gap-2 text-fg-muted">
            {["", "NM", "LP", "MP", "HP", "DMG"].map((c) => (
              <Link
                key={c || "all"}
                href={href({ condition: c || undefined })}
                className={(sp.condition || "") === c ? "text-fg" : "hover:text-fg"}
              >
                {c || t("allConditions")}
              </Link>
            ))}
          </div>
        </div>
      </aside>
      <div>
        <div className="mb-8 flex justify-end gap-4 text-[11px] uppercase tracking-[0.18em] text-fg-muted">
          <Link href={href({ sort: "price_asc" })}>{t("sortPriceAsc")}</Link>
          <Link href={href({ sort: "price_desc" })}>{t("sortPriceDesc")}</Link>
          <Link href={href({ sort: "newest" })}>{t("sortNew")}</Link>
        </div>
        {items.length === 0 ? (
          <p className="text-fg-muted">{t("empty")}</p>
        ) : (
          <div className="grid grid-cols-2 gap-8 lg:grid-cols-3">
            {items.map((card) => (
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
        )}
      </div>
    </div>
  );
}
