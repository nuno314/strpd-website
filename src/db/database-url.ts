export type DatabaseTarget =
  | { kind: "pglite"; path: string }
  | { kind: "postgres"; url: string };

export function isPostgresUrl(url: string) {
  return url.startsWith("postgres://") || url.startsWith("postgresql://");
}

export function parseDatabaseUrl(url: string | undefined): DatabaseTarget {
  const value = url?.trim() ?? "";
  if (!value) {
    throw new Error("DATABASE_URL is not set");
  }
  if (value.startsWith("pglite:")) {
    return { kind: "pglite", path: value.slice("pglite:".length) };
  }
  if (!isPostgresUrl(value)) {
    throw new Error(
      "DATABASE_URL must be postgresql://... on production. PGlite and Turso URLs are not supported on Vercel.",
    );
  }
  return { kind: "postgres", url: value };
}
