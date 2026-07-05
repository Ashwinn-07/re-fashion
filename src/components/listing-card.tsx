import { Link } from "@tanstack/react-router";
import { formatPrice } from "@/lib/categories";

export interface CardListing {
  id: string;
  title: string;
  price: number | string;
  category: string;
  location: string;
  images: string[];
  status?: string;
}

export function ListingCard({ l }: { l: CardListing }) {
  const img = l.images?.[0];
  return (
    <Link to="/listings/$id" params={{ id: l.id }} className="group block hover-lift">
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-secondary">
        {img ? (
          <img
            src={img}
            alt={l.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.04]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-ink-soft/50 display text-4xl">·</div>
        )}
        {l.status === "sold" && (
          <div className="absolute inset-0 flex items-center justify-center bg-ink/60">
            <span className="display text-4xl text-paper">Sold</span>
          </div>
        )}
      </div>
      <div className="mt-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="eyebrow">{l.category} · {l.location}</p>
          <h3 className="mt-1 truncate font-sans text-[15px] font-medium">{l.title}</h3>
        </div>
        <span className="display text-lg leading-tight whitespace-nowrap">{formatPrice(l.price)}</span>
      </div>
    </Link>
  );
}
