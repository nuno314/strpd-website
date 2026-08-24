import { NextRequest, NextResponse } from "next/server";
import { settlePayment } from "@/lib/payments/settle";
import { publicAppUrl } from "@/lib/app-url";

export async function GET(req: NextRequest) {
  const paymentId = req.nextUrl.searchParams.get("paymentId");
  if (!paymentId) return NextResponse.json({ error: "missing" }, { status: 400 });
  await settlePayment(paymentId);
  const appUrl = publicAppUrl();
  return NextResponse.redirect(`${appUrl}/checkout/return?status=paid`);
}
