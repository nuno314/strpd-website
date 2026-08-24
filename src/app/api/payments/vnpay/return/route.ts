import { NextRequest, NextResponse } from "next/server";
import { verifyVnpay } from "@/lib/payments/vnpay";
import { settlePayment } from "@/lib/payments/settle";
import { publicAppUrl } from "@/lib/app-url";

export async function GET(req: NextRequest) {
  const query = Object.fromEntries(req.nextUrl.searchParams.entries());
  const appUrl = publicAppUrl();
  if (verifyVnpay(query) && query.vnp_ResponseCode === "00") {
    await settlePayment(query.vnp_TxnRef!);
    return NextResponse.redirect(`${appUrl}/checkout/return?status=paid`);
  }
  return NextResponse.redirect(`${appUrl}/checkout/return?status=pending`);
}
