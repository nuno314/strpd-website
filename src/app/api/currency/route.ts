import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { CURRENCY_COOKIE } from "@/lib/currency";
import { parseCurrency } from "@/lib/money";

export async function POST(req: Request) {
  const { currency } = (await req.json()) as { currency?: string };
  const value = parseCurrency(currency);
  (await cookies()).set(CURRENCY_COOKIE, value, { path: "/", maxAge: 60 * 60 * 24 * 365 });
  return NextResponse.json({ currency: value });
}
