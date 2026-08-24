function isLocalhost(url: string) {
  return /localhost|127\.0\.0\.1/i.test(url);
}

function toHttpOrigin(raw?: string | null): string | null {
  if (!raw) return null;
  let value = raw.trim().replace(/\/$/, "");
  if (!value) return null;
  if (!/^https?:\/\//i.test(value)) {
    value = `https://${value}`;
  }
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;
    return `${parsed.protocol}//${parsed.host}`;
  } catch {
    return null;
  }
}

export function publicAppUrl() {
  const candidates = [
    process.env.BETTER_AUTH_URL,
    process.env.NEXT_PUBLIC_APP_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL,
    process.env.VERCEL_URL,
    "https://strpd-website.vercel.app",
    "http://localhost:3000",
  ];
  for (const candidate of candidates) {
    const origin = toHttpOrigin(candidate);
    if (!origin) continue;
    if (process.env.VERCEL && isLocalhost(origin)) continue;
    return origin;
  }
  return "https://strpd-website.vercel.app";
}

export function trustedAuthOrigins() {
  const origins = new Set<string>();
  for (const value of [
    publicAppUrl(),
    process.env.BETTER_AUTH_URL,
    process.env.NEXT_PUBLIC_APP_URL,
    process.env.BETTER_AUTH_TRUSTED_ORIGINS,
    "https://strpd-website.vercel.app",
    process.env.VERCEL_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL,
  ]) {
    if (!value) continue;
    for (const part of value.split(",")) {
      const origin = toHttpOrigin(part);
      if (origin) origins.add(origin);
    }
  }
  return [...origins];
}
