import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { formatMoney, type DisplayCurrency } from "@/lib/money";

export function CardTile({
  href,
  name,
  setName,
  number,
  image,
  priceVnd,
  currency,
}: {
  href: string;
  name: string;
  setName: string;
  number: string;
  image: string | null;
  priceVnd: number | null;
  currency: DisplayCurrency;
}) {
  return (
    <Link href={href} className="group block">
      <div className="relative aspect-[0.72] overflow-hidden bg-bg-elevated">
        {image ? (
          <Image
            src={image}
            alt={name}
            fill
            className="object-contain p-6 transition-transform duration-[400ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
            sizes="(max-width: 768px) 50vw, 33vw"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-fg-muted">—</div>
        )}
      </div>
      <div className="mt-4 space-y-1">
        <p className="text-[10px] uppercase tracking-[0.22em] text-fg-muted">
          {setName} · {number}
        </p>
        <h3 className="font-display text-xl text-fg">{name}</h3>
        {priceVnd != null ? (
          <p className="text-sm text-accent">{formatMoney(priceVnd, currency)}</p>
        ) : (
          <p className="text-sm text-fg-muted">—</p>
        )}
      </div>
    </Link>
  );
}
