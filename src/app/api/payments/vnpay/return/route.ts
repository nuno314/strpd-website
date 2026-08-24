import { NextRequest, NextResponse } from "next/server";
import { verifyVnpay } from "@/lib/payments/vnpay";
import { settlePayment } from "@/lib/payments/settle";

export async function GET(req: NextRequest) {
  const query = Object.fromEntries(req.nextUrl.searchParams.entries());
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  if (verifyVnpay(query) && query.vnp_ResponseCode === "00") {
    await settlePayment(query.vnp_TxnRef!);
    return NextResponse.redirect(`${appUrl}/checkout/return?status=paid`);
  }
  return NextResponse.redirect(`${appUrl}/checkout/return?status=pending`);
}
