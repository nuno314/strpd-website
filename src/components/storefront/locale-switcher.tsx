"use client";

import { usePathname, useRouter } from "@/i18n/navigation";
import { useLocale } from "next-intl";

export function LocaleSwitcher() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const next = locale === "vi" ? "en" : "vi";

  return (
    <button
      type="button"
      onClick={() => router.replace(pathname, { locale: next })}
      className="uppercase tracking-[0.18em] hover:text-fg"
    >
      {next}
    </button>
  );
}
