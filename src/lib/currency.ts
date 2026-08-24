import { cookies } from "next/headers";
import { parseCurrency, type DisplayCurrency } from "@/lib/money";

export const CURRENCY_COOKIE = "strpd_currency";

export async function getDisplayCurrency(): Promise<DisplayCurrency> {
  const store = await cookies();
  return parseCurrency(store.get(CURRENCY_COOKIE)?.value);
}
