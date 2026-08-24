import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

export async function BrandMark({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const t = await getTranslations("Brand");
  const sizes = {
    sm: "text-lg tracking-[0.28em]",
    md: "text-xl tracking-[0.32em]",
    lg: "text-3xl tracking-[0.36em] md:text-4xl",
  };
  return (
    <Link href="/" className="group inline-flex flex-col items-start">
      <span className={`font-display font-medium text-fg ${sizes[size]}`}>
        {t("name")}
      </span>
      {size !== "sm" ? (
        <span className="mt-1 text-[10px] uppercase tracking-[0.28em] text-fg-muted transition-colors duration-300 group-hover:text-accent">
          {t("tagline")}
        </span>
      ) : null}
    </Link>
  );
}
