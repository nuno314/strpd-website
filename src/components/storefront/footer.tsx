import { getTranslations } from "next-intl/server";

export async function Footer() {
  const t = await getTranslations("Footer");
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-6 py-10 md:flex-row md:items-end md:justify-between">
        <p className="font-display text-2xl text-fg">{t("name")}</p>
        <p className="max-w-sm text-sm leading-relaxed text-fg-muted">{t("note")}</p>
      </div>
    </footer>
  );
}
