"use client";

import { useRouter } from "next/navigation";
import type { DisplayCurrency } from "@/lib/money";

export function CurrencySwitcher({ value }: { value: DisplayCurrency }) {
  const router = useRouter();
  async function toggle() {
    const next = value === "VND" ? "USD" : "VND";
    await fetch("/api/currency", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currency: next }),
    });
    router.refresh();
  }
  return (
    <button type="button" onClick={toggle} className="hover:text-fg">
      {value}
    </button>
  );
}
