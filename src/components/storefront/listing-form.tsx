"use client";

import { useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { AtelierButton, FieldLabel, TextInput } from "@/components/storefront/forms";

export function ListingForm({
  cards,
  listing,
}: {
  cards: { id: string; name: string; number: string }[];
  listing?: {
    id: string;
    cardId: string;
    language: string;
    finish: string;
    condition: string;
    gradeCompany: string | null;
    gradeScore: string | null;
    priceVnd: number;
    quantity: number;
    notes: string | null;
  };
}) {
  const t = useTranslations("Seller");
  const router = useRouter();

  return (
    <form
      className="mt-10 space-y-5"
      onSubmit={async (e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        const payload = Object.fromEntries(form.entries());
        const url = listing ? `/api/seller/listings/${listing.id}` : "/api/seller/listings";
        await fetch(url, {
          method: listing ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...payload,
            priceVnd: Number(payload.priceVnd),
            quantity: Number(payload.quantity),
          }),
        });
        router.push("/seller");
        router.refresh();
      }}
    >
      <label className="block">
        <FieldLabel>Card</FieldLabel>
        <select
          name="cardId"
          defaultValue={listing?.cardId}
          className="w-full border-b border-line bg-transparent py-2 outline-none"
          required
        >
          {cards.map((c) => (
            <option key={c.id} value={c.id} className="bg-bg">
              {c.name} · {c.number}
            </option>
          ))}
        </select>
      </label>
      <label className="block">
        <FieldLabel>Language</FieldLabel>
        <select name="language" defaultValue={listing?.language ?? "EN"} className="w-full border-b border-line bg-transparent py-2">
          {["EN", "JP", "KR", "ZH"].map((l) => (
            <option key={l} value={l} className="bg-bg">
              {l}
            </option>
          ))}
        </select>
      </label>
      <label className="block">
        <FieldLabel>Finish</FieldLabel>
        <TextInput name="finish" defaultValue={listing?.finish ?? "nonholo"} />
      </label>
      <label className="block">
        <FieldLabel>Condition</FieldLabel>
        <select name="condition" defaultValue={listing?.condition ?? "NM"} className="w-full border-b border-line bg-transparent py-2">
          {["NM", "LP", "MP", "HP", "DMG"].map((c) => (
            <option key={c} value={c} className="bg-bg">
              {c}
            </option>
          ))}
        </select>
      </label>
      <label className="block">
        <FieldLabel>Grading</FieldLabel>
        <TextInput name="gradingCompany" defaultValue={listing?.gradeCompany ?? ""} />
      </label>
      <label className="block">
        <FieldLabel>Grade</FieldLabel>
        <TextInput name="grade" defaultValue={listing?.gradeScore ?? ""} />
      </label>
      <label className="block">
        <FieldLabel>{t("price")}</FieldLabel>
        <TextInput name="priceVnd" type="number" min={0} defaultValue={listing?.priceVnd ?? 0} required />
      </label>
      <label className="block">
        <FieldLabel>{t("qty")}</FieldLabel>
        <TextInput name="quantity" type="number" min={0} defaultValue={listing?.quantity ?? 1} required />
      </label>
      <label className="block">
        <FieldLabel>{t("notes")}</FieldLabel>
        <TextInput name="notes" defaultValue={listing?.notes ?? ""} />
      </label>
      <AtelierButton type="submit">{t("save")}</AtelierButton>
    </form>
  );
}
