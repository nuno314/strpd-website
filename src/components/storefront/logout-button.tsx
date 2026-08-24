"use client";

import { useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { authClient } from "@/lib/auth-client";

export function LogoutButton() {
  const t = useTranslations("Nav");
  const router = useRouter();
  return (
    <button
      type="button"
      className="text-[11px] uppercase tracking-[0.18em] text-fg-muted hover:text-fg"
      onClick={async () => {
        await authClient.signOut();
        router.push("/");
        router.refresh();
      }}
    >
      {t("logout")}
    </button>
  );
}
