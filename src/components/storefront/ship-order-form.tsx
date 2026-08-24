"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { AtelierButton, FieldLabel, TextInput } from "@/components/storefront/forms";

export function ShipOrderForm({ orderId }: { orderId: string }) {
  const t = useTranslations("Seller");
  const router = useRouter();
  return (
    <form
      className="mt-4 flex flex-wrap items-end gap-4"
      onSubmit={async (e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        await fetch(`/api/seller/orders/${orderId}/ship`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(Object.fromEntries(form.entries())),
        });
        router.refresh();
      }}
    >
      <label>
        <FieldLabel>{t("carrier")}</FieldLabel>
        <TextInput name="carrier" defaultValue="GHN" />
      </label>
      <label>
        <FieldLabel>{t("tracking")}</FieldLabel>
        <TextInput name="trackingNumber" required />
      </label>
      <AtelierButton type="submit">{t("ship")}</AtelierButton>
    </form>
  );
}
