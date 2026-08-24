"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

export function AddToCartButton({ listingId }: { listingId: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [err, setErr] = useState<string | null>(null);

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => {
        setErr(null);
        start(async () => {
          const res = await fetch("/api/cart", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ listingId, quantity: 1 }),
          });
          if (res.status === 401) {
            router.push("/login");
            return;
          }
          if (!res.ok) {
            setErr("—");
            return;
          }
          router.refresh();
        });
      }}
      className="justify-self-start text-[11px] uppercase tracking-[0.18em] text-accent transition-colors duration-300 hover:text-accent-hover disabled:opacity-50"
    >
      {pending ? "…" : err ? err : "+"}
    </button>
  );
}
