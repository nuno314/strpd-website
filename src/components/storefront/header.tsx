import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { BrandMark } from "@/components/storefront/brand-mark";
import { SearchField } from "@/components/storefront/search-field";
import { LocaleSwitcher } from "@/components/storefront/locale-switcher";
import { CurrencySwitcher } from "@/components/storefront/currency-switcher";
import { getDisplayCurrency } from "@/lib/currency";

type Props = {
  user: { name: string; role: string } | null;
  cartCount: number;
};

export async function Header({ user, cartCount }: Props) {
  const t = await getTranslations("Nav");
  const currency = await getDisplayCurrency();

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center gap-6 px-6 py-4">
        <BrandMark size="sm" />
        <nav className="hidden items-center gap-8 text-[12px] uppercase tracking-[0.2em] text-fg-muted md:flex">
          <Link href="/catalog" className="transition-colors duration-300 hover:text-fg">
            {t("catalog")}
          </Link>
        </nav>
        <div className="ml-auto hidden flex-1 max-w-md md:block">
          <SearchField placeholder={t("search")} />
        </div>
        <div className="ml-auto flex items-center gap-4 text-[11px] uppercase tracking-[0.18em] text-fg-muted md:ml-0">
          <CurrencySwitcher value={currency} />
          <LocaleSwitcher />
          {user ? (
            <>
              {user.role === "seller" || user.role === "admin" ? (
                <Link href="/seller" className="hover:text-fg">
                  {t("sell")}
                </Link>
              ) : (
                <Link href="/seller/apply" className="hover:text-fg">
                  {t("sell")}
                </Link>
              )}
              {user.role === "admin" ? (
                <Link href="/admin" className="hover:text-fg">
                  {t("admin")}
                </Link>
              ) : null}
              <Link href="/account" className="hover:text-fg">
                {t("account")}
              </Link>
            </>
          ) : (
            <Link href="/login" className="hover:text-fg">
              {t("login")}
            </Link>
          )}
          <Link href="/cart" className="text-accent hover:text-accent-hover">
            {t("cart")}
            {cartCount > 0 ? <span className="ml-1 text-fg">({cartCount})</span> : null}
          </Link>
        </div>
      </div>
    </header>
  );
}
