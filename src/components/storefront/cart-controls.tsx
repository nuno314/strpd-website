"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useTransition } from "react";

export function CartControls({ itemId, quantity }: { itemId: string; quantity: number }) {
  const t = useTranslations("Cart");
  const router = useRouter();
  const [pending, start] = useTransition();

  function patch(nextQty: number) {
    start(async () => {
      await fetch("/api/cart", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemId, quantity: nextQty }),
      });
      router.refresh();
    });
  }

  return (
    <div className="mt-4 flex items-center gap-4 text-[11px] uppercase tracking-[0.16em] text-fg-muted">
      <button disabled={pending} onClick={() => patch(quantity - 1)} type="button">
        −
      </button>
      <span className="text-fg">{quantity}</span>
      <button disabled={pending} onClick={() => patch(quantity + 1)} type="button">
        +
      </button>
      <button disabled={pending} onClick={() => patch(0)} type="button" className="ml-4 hover:text-danger">
        {t("remove")}
      </button>
    </div>
  );
}
