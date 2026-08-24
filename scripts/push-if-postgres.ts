import { spawnSync } from "node:child_process";
import { isPostgresUrl } from "../src/db/database-url";

const url = (process.env.DATABASE_URL ?? "").trim();

if (process.env.VERCEL && !isPostgresUrl(url)) {
  console.warn(
    "Skipping db push: set DATABASE_URL to postgresql://... (Neon/Supabase). Current value is not Postgres, so PGlite/Turso will not work on Vercel.",
  );
  process.exit(0);
}

if (isPostgresUrl(url)) {
  const result = spawnSync("npx", ["drizzle-kit", "push", "--force"], {
    stdio: "inherit",
    shell: true,
  });
  process.exit(result.status ?? 1);
}
