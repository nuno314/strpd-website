"use client";

import { createAuthClient } from "better-auth/react";

function clientBaseUrl() {
  if (typeof window !== "undefined") return window.location.origin;
  const raw = (process.env.NEXT_PUBLIC_APP_URL || "https://strpd-website.vercel.app").trim();
  if (/localhost|127\.0\.0\.1/i.test(raw)) return "https://strpd-website.vercel.app";
  if (/^https?:\/\//i.test(raw)) return raw.replace(/\/$/, "");
  return `https://${raw.replace(/\/$/, "")}`;
}

export const authClient = createAuthClient({
  baseURL: clientBaseUrl(),
});
