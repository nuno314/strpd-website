import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/session";
import { createCheckout } from "@/lib/checkout";
import { createVnpayUrl, vnpayEnabled } from "@/lib/payments/vnpay";
import { createMomoPayment, momoEnabled } from "@/lib/payments/momo";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { publicAppUrl } from "@/lib/app-url";

const schema = z.object({
  addressId: z.string(),
  provider: z.enum(["sandbox", "vnpay", "momo"]),
});

export async function POST(req: Request) {
  const limited = await rateLimit(`${clientIp(req)}:pay`, 20, 60_000);
  if (!limited.success) return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  const session = await getSession();
  if (!session?.user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const body = schema.parse(await req.json());
  const checkout = await createCheckout({
    userId: session.user.id,
    addressId: body.addressId,
    provider: body.provider,
  });

  const appUrl = publicAppUrl();

  if (body.provider === "sandbox") {
    return NextResponse.json({
      redirectUrl: `${appUrl}/api/payments/sandbox?paymentId=${checkout.paymentId}`,
    });
  }

  if (body.provider === "vnpay") {
    if (!vnpayEnabled()) {
      return NextResponse.json({ error: "vnpay_unconfigured" }, { status: 400 });
    }
    const url = createVnpayUrl({
      amountVnd: checkout.amountVnd,
      orderId: checkout.paymentId,
      orderInfo: `STRPD ${checkout.paymentId}`,
      ip: clientIp(req),
      returnUrl: `${appUrl}/api/payments/vnpay/return`,
    });
    return NextResponse.json({ redirectUrl: url });
  }

  if (!momoEnabled()) {
    return NextResponse.json({ error: "momo_unconfigured" }, { status: 400 });
  }
  const momo = await createMomoPayment({
    amountVnd: checkout.amountVnd,
    orderId: checkout.paymentId,
    orderInfo: `STRPD ${checkout.paymentId}`,
    redirectUrl: `${appUrl}/checkout/return`,
    ipnUrl: `${appUrl}/api/payments/momo/ipn`,
  });
  return NextResponse.json({
    redirectUrl: momo.payUrl || `${appUrl}/checkout/return?status=pending`,
  });
}
