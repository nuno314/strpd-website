import { defineConfig } from "drizzle-kit";
import { config } from "dotenv";
import { parseDatabaseUrl } from "./src/db/database-url";

config({ path: ".env" });

const target = parseDatabaseUrl(process.env.DATABASE_URL);

export default target.kind === "pglite"
  ? defineConfig({
      schema: "./src/db/schema.ts",
      out: "./drizzle",
      dialect: "postgresql",
      driver: "pglite",
      dbCredentials: {
        url: target.path,
      },
    })
  : defineConfig({
      schema: "./src/db/schema.ts",
      out: "./drizzle",
      dialect: "postgresql",
      dbCredentials: {
        url: target.url,
      },
    });
