"use client";

import { useRouter } from "@/i18n/navigation";
import { useState, useTransition } from "react";

export function SearchField({ placeholder }: { placeholder: string }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [, start] = useTransition();

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        start(() => router.push(`/catalog?q=${encodeURIComponent(q)}`));
      }}
    >
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={placeholder}
        className="w-full border-b border-line bg-transparent py-2 text-sm text-fg outline-none transition-[border-color] duration-300 placeholder:text-fg-muted focus:border-accent"
      />
    </form>
  );
}
