import { NextRequest, NextResponse } from "next/server";
import { verifyVnpay } from "@/lib/payments/vnpay";
import { settlePayment } from "@/lib/payments/settle";

export async function GET(req: NextRequest) {
  const query = Object.fromEntries(req.nextUrl.searchParams.entries());
  if (!verifyVnpay(query)) {
    return NextResponse.json({ RspCode: "97", Message: "invalid signature" });
  }
  if (query.vnp_ResponseCode === "00") {
    await settlePayment(query.vnp_TxnRef!);
  }
  return NextResponse.json({ RspCode: "00", Message: "success" });
}

export async function POST(req: NextRequest) {
  return GET(req);
}
