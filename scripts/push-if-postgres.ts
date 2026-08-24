import { spawnSync } from "node:child_process";

const url = process.env.DATABASE_URL ?? "";

if (process.env.VERCEL && !url.startsWith("postgres")) {
  console.error(
    "Vercel deploys need DATABASE_URL=postgresql://... (Neon/Supabase). PGlite and Turso URLs will not work.",
  );
  process.exit(1);
}

if (url.startsWith("postgres")) {
  const result = spawnSync("npx", ["drizzle-kit", "push", "--force"], {
    stdio: "inherit",
    shell: true,
  });
  process.exit(result.status ?? 1);
}
