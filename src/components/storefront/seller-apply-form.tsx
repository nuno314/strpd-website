"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { AtelierButton, FieldLabel, TextInput } from "@/components/storefront/forms";

export function SellerApplyForm() {
  const t = useTranslations("Seller");
  const router = useRouter();
  return (
    <form
      className="mt-10 space-y-5"
      onSubmit={async (e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        await fetch("/api/seller/apply", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(Object.fromEntries(form.entries())),
        });
        router.refresh();
      }}
    >
      <label className="block">
        <FieldLabel>{t("shopName")}</FieldLabel>
        <TextInput name="displayName" required />
      </label>
      <label className="block">
        <FieldLabel>{t("phone")}</FieldLabel>
        <TextInput name="phone" required />
      </label>
      <label className="block">
        <FieldLabel>{t("bankName")}</FieldLabel>
        <TextInput name="bankName" required />
      </label>
      <label className="block">
        <FieldLabel>{t("bankAccount")}</FieldLabel>
        <TextInput name="bankAccount" required />
      </label>
      <label className="block">
        <FieldLabel>{t("bankHolder")}</FieldLabel>
        <TextInput name="accountName" required />
      </label>
      <AtelierButton type="submit">{t("submitApply")}</AtelierButton>
    </form>
  );
}
