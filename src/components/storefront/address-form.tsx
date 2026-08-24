"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { AtelierButton, FieldLabel, TextInput } from "@/components/storefront/forms";

export function AddressForm() {
  const t = useTranslations("Account");
  const router = useRouter();
  return (
    <form
      className="mt-8 space-y-5"
      onSubmit={async (e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        await fetch("/api/addresses", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(Object.fromEntries(form.entries())),
        });
        router.refresh();
        (e.target as HTMLFormElement).reset();
      }}
    >
      <label className="block">
        <FieldLabel>{t("fullName")}</FieldLabel>
        <TextInput name="fullName" required />
      </label>
      <label className="block">
        <FieldLabel>{t("phone")}</FieldLabel>
        <TextInput name="phone" required />
      </label>
      <label className="block">
        <FieldLabel>{t("line1")}</FieldLabel>
        <TextInput name="line1" required />
      </label>
      <label className="block">
        <FieldLabel>{t("ward")}</FieldLabel>
        <TextInput name="ward" />
      </label>
      <label className="block">
        <FieldLabel>{t("district")}</FieldLabel>
        <TextInput name="district" />
      </label>
      <label className="block">
        <FieldLabel>{t("city")}</FieldLabel>
        <TextInput name="city" required />
      </label>
      <AtelierButton type="submit">{t("saveAddress")}</AtelierButton>
    </form>
  );
}
