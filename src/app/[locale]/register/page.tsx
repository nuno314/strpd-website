"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { authClient } from "@/lib/auth-client";
import { AtelierButton, FieldLabel, TextInput } from "@/components/storefront/forms";

export default function RegisterPage() {
  const t = useTranslations("Auth");
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  return (
    <div className="mx-auto max-w-md px-6 py-24">
      <h1 className="font-display text-4xl">{t("registerTitle")}</h1>
      <form
        className="mt-10 space-y-6"
        onSubmit={async (e) => {
          e.preventDefault();
          setError(null);
          setPending(true);
          const form = new FormData(e.currentTarget);
          try {
            const res = await authClient.signUp.email({
              name: String(form.get("name")),
              email: String(form.get("email")),
              password: String(form.get("password")),
            });
            if (res.error) setError(res.error.message || t("genericError"));
            else router.push("/");
          } catch {
            setError(t("genericError"));
          } finally {
            setPending(false);
          }
        }}
      >
        <label className="block">
          <FieldLabel>{t("name")}</FieldLabel>
          <TextInput name="name" required />
        </label>
        <label className="block">
          <FieldLabel>{t("email")}</FieldLabel>
          <TextInput name="email" type="email" required />
        </label>
        <label className="block">
          <FieldLabel>{t("password")}</FieldLabel>
          <TextInput name="password" type="password" minLength={8} required />
        </label>
        {error ? <p className="text-sm text-danger">{error}</p> : null}
        <AtelierButton type="submit" disabled={pending}>
          {t("submitRegister")}
        </AtelierButton>
      </form>
      <p className="mt-8 text-sm text-fg-muted">
        <Link href="/login" className="text-accent">
          {t("hasAccount")}
        </Link>
      </p>
    </div>
  );
}
