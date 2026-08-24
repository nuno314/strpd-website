import { createHmac } from "crypto";

export function momoEnabled() {
  return Boolean(
    process.env.MOMO_PARTNER_CODE &&
      process.env.MOMO_ACCESS_KEY &&
      process.env.MOMO_SECRET_KEY,
  );
}

export function momoSignature(raw: string, secret: string) {
  return createHmac("sha256", secret).update(raw).digest("hex");
}

export async function createMomoPayment(opts: {
  amountVnd: number;
  orderId: string;
  orderInfo: string;
  redirectUrl: string;
  ipnUrl: string;
}) {
  const partnerCode = process.env.MOMO_PARTNER_CODE!;
  const accessKey = process.env.MOMO_ACCESS_KEY!;
  const secretKey = process.env.MOMO_SECRET_KEY!;
  const endpoint =
    process.env.MOMO_ENDPOINT ||
    "https://test-payment.momo.vn/v2/gateway/api/create";
  const requestId = `${opts.orderId}-${Date.now()}`;
  const extraData = "";
  const requestType = "payWithMethod";
  const raw = `accessKey=${accessKey}&amount=${opts.amountVnd}&extraData=${extraData}&ipnUrl=${opts.ipnUrl}&orderId=${opts.orderId}&orderInfo=${opts.orderInfo}&partnerCode=${partnerCode}&redirectUrl=${opts.redirectUrl}&requestId=${requestId}&requestType=${requestType}`;
  const signature = momoSignature(raw, secretKey);

  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      partnerCode,
      accessKey,
      requestId,
      amount: String(opts.amountVnd),
      orderId: opts.orderId,
      orderInfo: opts.orderInfo,
      redirectUrl: opts.redirectUrl,
      ipnUrl: opts.ipnUrl,
      extraData,
      requestType,
      signature,
      lang: "vi",
    }),
  });
  return (await res.json()) as { payUrl?: string; resultCode?: number; message?: string };
}

export function verifyMomoIpn(body: Record<string, string | number>) {
  const accessKey = process.env.MOMO_ACCESS_KEY;
  const secretKey = process.env.MOMO_SECRET_KEY;
  const partnerCode = process.env.MOMO_PARTNER_CODE;
  if (!accessKey || !secretKey || !partnerCode) return false;
  const raw = `accessKey=${accessKey}&amount=${body.amount}&extraData=${body.extraData ?? ""}&message=${body.message ?? ""}&orderId=${body.orderId}&orderInfo=${body.orderInfo}&orderType=${body.orderType ?? ""}&partnerCode=${partnerCode}&payType=${body.payType ?? ""}&requestId=${body.requestId}&responseTime=${body.responseTime}&resultCode=${body.resultCode}&transId=${body.transId}`;
  const expected = momoSignature(raw, secretKey);
  return expected === String(body.signature ?? "");
}
