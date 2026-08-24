import { formatMoney, type DisplayCurrency } from "@/lib/money";
import { AddToCartButton } from "@/components/storefront/add-to-cart-button";

export function ListingRow({
  listingId,
  sellerName,
  language,
  finish,
  condition,
  grade,
  priceVnd,
  quantity,
  currency,
  canBuy,
}: {
  listingId: string;
  sellerName: string;
  language: string;
  finish: string;
  condition: string;
  grade: string | null;
  priceVnd: number;
  quantity: number;
  currency: DisplayCurrency;
  canBuy: boolean;
}) {
  return (
    <div className="grid grid-cols-2 gap-3 border-t border-line py-5 text-sm md:grid-cols-[1.4fr_0.6fr_0.7fr_0.7fr_0.8fr_0.6fr_auto] md:items-center">
      <p className="text-fg">{sellerName}</p>
      <p className="text-[11px] uppercase tracking-[0.16em] text-fg-muted">{language}</p>
      <p className="text-[11px] uppercase tracking-[0.16em] text-fg-muted">{finish}</p>
      <p className="text-[11px] uppercase tracking-[0.16em] text-fg-muted">
        {condition}
        {grade ? ` · ${grade}` : ""}
      </p>
      <p className="font-medium text-accent">{formatMoney(priceVnd, currency)}</p>
      <p className="text-fg-muted">{quantity}</p>
      {canBuy ? (
        <AddToCartButton listingId={listingId} />
      ) : (
        <span className="text-[11px] uppercase tracking-[0.16em] text-fg-muted">—</span>
      )}
    </div>
  );
}
