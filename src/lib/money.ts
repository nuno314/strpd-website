export type DisplayCurrency = "VND" | "USD";

export const DEFAULT_USD_VND_RATE = Number(process.env.USD_VND_RATE || 25000);

export function formatVnd(amount: number) {
  return new Intl.NumberFormat("vi-VN").format(amount) + " ₫";
}

export function formatUsdFromVnd(amountVnd: number, rate = DEFAULT_USD_VND_RATE) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amountVnd / rate);
}

export function formatMoney(amountVnd: number, currency: DisplayCurrency = "VND") {
  return currency === "USD" ? formatUsdFromVnd(amountVnd) : formatVnd(amountVnd);
}

export function parseCurrency(value?: string | null): DisplayCurrency {
  return value === "USD" ? "USD" : "VND";
}
