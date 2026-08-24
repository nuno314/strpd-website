import { headers } from "next/headers";
import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { sellerProfiles } from "@/db/schema";

export async function getSession() {
  return auth.api.getSession({ headers: await headers() });
}

export async function requireUser() {
  const session = await getSession();
  if (!session?.user) throw new Error("UNAUTHENTICATED");
  return session.user;
}

export async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== "admin") throw new Error("FORBIDDEN");
  return user;
}

export async function getApprovedSeller(userId: string) {
  const [profile] = await db
    .select()
    .from(sellerProfiles)
    .where(eq(sellerProfiles.userId, userId))
    .limit(1);
  if (!profile || profile.status !== "approved") return null;
  return profile;
}

export async function requireApprovedSeller() {
  const user = await requireUser();
  const profile = await getApprovedSeller(user.id);
  if (!profile) throw new Error("NOT_SELLER");
  return { user, profile };
}
