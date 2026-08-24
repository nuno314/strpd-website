"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { AtelierButton, FieldLabel } from "@/components/storefront/forms";

export function CheckoutForm({
  addresses,
}: {
  addresses: { id: string; label: string }[];
}) {
  const t = useTranslations("Checkout");
  const [error, setError] = useState<string | null>(null);
  const sandbox = process.env.NEXT_PUBLIC_PAYMENTS_SANDBOX !== "false";

  return (
    <form
      className="mt-10 space-y-8"
      onSubmit={async (e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        const res = await fetch("/api/checkout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            addressId: form.get("addressId"),
            provider: form.get("provider"),
          }),
        });
        const json = await res.json();
        if (!res.ok) {
          setError(json.error || "Error");
          return;
        }
        window.location.href = json.redirectUrl;
      }}
    >
      <label className="block">
        <FieldLabel>{t("address")}</FieldLabel>
        <select
          name="addressId"
          className="mt-2 w-full border-b border-line bg-transparent py-2 outline-none"
          required
        >
          {addresses.map((a) => (
            <option key={a.id} value={a.id} className="bg-bg text-fg">
              {a.label}
            </option>
          ))}
        </select>
      </label>
      <fieldset>
        <FieldLabel>{t("method")}</FieldLabel>
        <div className="mt-3 space-y-2 text-sm">
          {sandbox ? (
            <label className="flex gap-3">
              <input type="radio" name="provider" value="sandbox" defaultChecked />
              {t("sandbox")}
            </label>
          ) : null}
          <label className="flex gap-3">
            <input type="radio" name="provider" value="vnpay" defaultChecked={!sandbox} />
            {t("vnpay")}
          </label>
          <label className="flex gap-3">
            <input type="radio" name="provider" value="momo" />
            {t("momo")}
          </label>
        </div>
      </fieldset>
      {error ? <p className="text-sm text-danger">{error}</p> : null}
      <AtelierButton type="submit">{t("placeOrder")}</AtelierButton>
    </form>
  );
}
