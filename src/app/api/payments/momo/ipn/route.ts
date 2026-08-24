import { NextResponse } from "next/server";
import { verifyMomoIpn } from "@/lib/payments/momo";
import { settlePayment } from "@/lib/payments/settle";

export async function POST(req: Request) {
  const body = (await req.json()) as Record<string, string | number>;
  if (!verifyMomoIpn(body)) {
    return NextResponse.json({ resultCode: 1, message: "invalid" });
  }
  if (Number(body.resultCode) === 0) {
    await settlePayment(String(body.orderId));
  }
  return NextResponse.json({ resultCode: 0, message: "ok" });
}
