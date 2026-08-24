export type DatabaseTarget =
  | { kind: "pglite"; path: string }
  | { kind: "postgres"; url: string };

export function parseDatabaseUrl(url: string | undefined): DatabaseTarget {
  if (!url) {
    throw new Error("DATABASE_URL is not set");
  }
  if (url.startsWith("pglite:")) {
    return { kind: "pglite", path: url.slice("pglite:".length) };
  }
  return { kind: "postgres", url };
}
