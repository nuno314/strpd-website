export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  try {
    const { ensurePostgresSchema } = await import("./db/migrate");
    await ensurePostgresSchema();
  } catch (error) {
    console.error("[db migrate]", error);
  }
}
