"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

export function AdminSellerActions({ sellerId }: { sellerId: string }) {
  const t = useTranslations("Admin");
  const router = useRouter();
  async function act(status: "approved" | "rejected") {
    await fetch(`/api/admin/sellers/${sellerId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    router.refresh();
  }
  return (
    <div className="flex gap-3 text-[11px] uppercase tracking-[0.16em]">
      <button type="button" onClick={() => act("approved")} className="text-accent">
        {t("approve")}
      </button>
      <button type="button" onClick={() => act("rejected")} className="text-danger">
        {t("reject")}
      </button>
    </div>
  );
}

export function HideListingButton({ listingId }: { listingId: string }) {
  const t = useTranslations("Admin");
  const router = useRouter();
  return (
    <button
      type="button"
      className="text-[11px] uppercase tracking-[0.16em] text-danger"
      onClick={async () => {
        await fetch(`/api/admin/listings/${listingId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: "hidden" }),
        });
        router.refresh();
      }}
    >
      {t("hide")}
    </button>
  );
}

export function MarkPayoutPaidButton({ payoutId }: { payoutId: string }) {
  const t = useTranslations("Admin");
  const router = useRouter();
  return (
    <button
      type="button"
      className="text-[11px] uppercase tracking-[0.16em] text-accent"
      onClick={async () => {
        await fetch(`/api/admin/payouts/${payoutId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: "paid" }),
        });
        router.refresh();
      }}
    >
      {t("markPaid")}
    </button>
  );
}
