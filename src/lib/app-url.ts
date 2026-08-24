function isLocalhost(url: string) {
  return /localhost|127\.0\.0\.1/i.test(url);
}

export function publicAppUrl() {
  const explicit = process.env.BETTER_AUTH_URL || process.env.NEXT_PUBLIC_APP_URL;
  if (explicit && !(process.env.VERCEL && isLocalhost(explicit))) {
    return explicit.replace(/\/$/, "");
  }
  const vercelHost =
    process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
  if (vercelHost) return `https://${vercelHost.replace(/^https?:\/\//, "")}`;
  return "http://localhost:3000";
}

export function trustedAuthOrigins() {
  const origins = new Set<string>();
  const add = (value?: string) => {
    if (!value) return;
    for (const part of value.split(",")) {
      const trimmed = part.trim().replace(/\/$/, "");
      if (trimmed) origins.add(trimmed);
    }
  };
  add(publicAppUrl());
  add(process.env.BETTER_AUTH_URL);
  add(process.env.NEXT_PUBLIC_APP_URL);
  add(process.env.BETTER_AUTH_TRUSTED_ORIGINS);
  add("https://strpd-website.vercel.app");
  if (process.env.VERCEL_URL) add(`https://${process.env.VERCEL_URL}`);
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    add(`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`);
  }
  return [...origins];
}
