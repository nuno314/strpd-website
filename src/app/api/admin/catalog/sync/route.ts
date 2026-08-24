import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/session";
import { syncSetFromApi } from "@/lib/catalog";

const schema = z.object({ setId: z.string().min(2) });

export async function POST(req: Request) {
  await requireAdmin();
  const body = schema.parse(await req.json());
  const result = await syncSetFromApi(body.setId);
  return NextResponse.json(result);
}
