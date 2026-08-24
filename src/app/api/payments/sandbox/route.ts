import { NextRequest, NextResponse } from "next/server";
import { settlePayment } from "@/lib/payments/settle";

export async function GET(req: NextRequest) {
  const paymentId = req.nextUrl.searchParams.get("paymentId");
  if (!paymentId) return NextResponse.json({ error: "missing" }, { status: 400 });
  await settlePayment(paymentId);
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  return NextResponse.redirect(`${appUrl}/checkout/return?status=paid`);
}
