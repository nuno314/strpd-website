import { getTranslations } from "next-intl/server";

export default async function CheckoutReturnPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const t = await getTranslations("Checkout");
  return (
    <div className="mx-auto max-w-lg px-6 py-24">
      <h1 className="font-display text-4xl">{t("title")}</h1>
      <p className="mt-6 text-fg-muted">{status === "paid" ? t("success") : t("pending")}</p>
    </div>
  );
}
