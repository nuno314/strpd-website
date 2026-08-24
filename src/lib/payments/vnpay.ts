import { createHmac } from "crypto";

export function vnpayEnabled() {
  return Boolean(process.env.VNPAY_TMN_CODE && process.env.VNPAY_HASH_SECRET);
}

function sortParams(input: Record<string, string>) {
  return Object.keys(input)
    .sort()
    .reduce<Record<string, string>>((acc, key) => {
      acc[key] = input[key]!;
      return acc;
    }, {});
}

export function signVnpay(params: Record<string, string>, secret: string) {
  const sorted = sortParams(params);
  const signData = Object.entries(sorted)
    .map(([k, v]) => `${k}=${encodeURIComponent(v).replace(/%20/g, "+")}`)
    .join("&");
  return createHmac("sha512", secret).update(signData).digest("hex");
}

export function createVnpayUrl(opts: {
  amountVnd: number;
  orderId: string;
  orderInfo: string;
  ip: string;
  returnUrl: string;
}) {
  const tmn = process.env.VNPAY_TMN_CODE!;
  const secret = process.env.VNPAY_HASH_SECRET!;
  const payUrl =
    process.env.VNPAY_URL ||
    "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html";

  const date = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  const createDate = `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`;

  const params: Record<string, string> = {
    vnp_Version: "2.1.0",
    vnp_Command: "pay",
    vnp_TmnCode: tmn,
    vnp_Amount: String(opts.amountVnd * 100),
    vnp_CurrCode: "VND",
    vnp_TxnRef: opts.orderId,
    vnp_OrderInfo: opts.orderInfo,
    vnp_OrderType: "other",
    vnp_Locale: "vn",
    vnp_ReturnUrl: opts.returnUrl,
    vnp_IpAddr: opts.ip || "127.0.0.1",
    vnp_CreateDate: createDate,
  };

  const vnp_SecureHash = signVnpay(params, secret);
  const query = Object.entries({ ...params, vnp_SecureHash })
    .map(([k, v]) => `${k}=${encodeURIComponent(v)}`)
    .join("&");
  return `${payUrl}?${query}`;
}

export function verifyVnpay(query: Record<string, string>) {
  const secret = process.env.VNPAY_HASH_SECRET;
  if (!secret) return false;
  const { vnp_SecureHash, vnp_SecureHashType, ...rest } = query;
  void vnp_SecureHashType;
  const signed = signVnpay(rest, secret);
  return signed.toLowerCase() === (vnp_SecureHash || "").toLowerCase();
}
