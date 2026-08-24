"use client";

import { createAuthClient } from "better-auth/react";

const envUrl = process.env.NEXT_PUBLIC_APP_URL;
const productionFallback = "https://strpd-website.vercel.app";

export const authClient = createAuthClient({
  baseURL:
    typeof window !== "undefined"
      ? window.location.origin
      : envUrl && !/localhost|127\.0\.0\.1/i.test(envUrl)
        ? envUrl
        : productionFallback,
});
