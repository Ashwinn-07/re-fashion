import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Nav } from "@/components/nav";
import { ListingCard } from "@/components/listing-card";
import { CATEGORIES } from "@/lib/categories";

export const Route = createFileRoute("/")({
  component: Index,
});

function Index() {
  const { data: listings = [] } = useQuery({
    queryKey: ["listings", "latest"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("listings")
        .select("id,title,price,category,location,images,status")
        .eq("status", "active")
        .order("created_at", { ascending: false })
        .limit(12);
      if (error) throw error;
      return data ?? [];
    },
  });

  return (
    <div className="min-h-screen bg-background">
      <Nav />

      {/* HERO editorial split */}
      <section className="border-b border-rule">
        <div className="mx-auto grid max-w-[1400px] gap-10 px-6 py-16 md:grid-cols-[1.1fr_1fr] md:gap-16 md:px-10 md:py-24">
          <div className="flex flex-col justify-between">
            <p className="eyebrow">№01 · Est. 2026</p>
            <div className="mt-10">
              <h1 className="display text-[clamp(2.75rem,7vw,6.5rem)] leading-[0.95]">
                Buy &amp; sell
                <br />
                <em className="italic font-light">pre-loved</em>
                <br />
                fashion.
              </h1>
              <p className="mt-8 max-w-md text-[15px] leading-relaxed text-ink-soft">
                A quiet marketplace for second-hand clothing. Post something you no longer wear.
                Find something someone loved before you.
              </p>
              <div className="mt-10 flex flex-wrap items-center gap-6">
                <Link
                  to="/browse"
                  className="group inline-flex items-center gap-3 bg-ink px-6 py-4 text-sm uppercase tracking-[0.2em] text-paper transition-colors hover:bg-primary"
                >
                  Browse listings
                  <span className="transition-transform group-hover:translate-x-1">→</span>
                </Link>
                <Link
                  to="/sell"
                  className="border-b border-ink pb-1 text-sm uppercase tracking-[0.18em]"
                >
                  or, sell an item
                </Link>
              </div>
            </div>
          </div>

          {/* Editorial numeric plate */}
          <div className="relative hidden md:block">
            <div className="absolute inset-0 border border-rule" />
            <div className="absolute right-6 top-6 text-right">
              <p className="eyebrow">Vol. I</p>
              <p className="display mt-2 text-6xl leading-none">FW/26</p>
            </div>
            <div className="absolute bottom-6 left-6">
              <p className="eyebrow">Categories in circulation</p>
              <ul className="mt-3 grid grid-cols-2 gap-x-8 gap-y-1 text-sm">
                {CATEGORIES.slice(0, 8).map((c) => (
                  <li key={c} className="flex items-baseline gap-2">
                    <span className="text-ink-soft text-xs tabular-nums">
                      {String(CATEGORIES.indexOf(c) + 1).padStart(2, "0")}
                    </span>
                    <Link
                      to="/browse"
                      search={{ category: c } as any}
                      className="hover:text-primary"
                    >
                      {c}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
              <p className="display italic text-[10rem] leading-none text-primary/85">R</p>
            </div>
          </div>
        </div>
      </section>

      {/* LATEST */}
      <section className="mx-auto max-w-[1400px] px-6 py-16 md:px-10 md:py-24">
        <div className="flex items-end justify-between border-b border-rule pb-6">
          <div>
            <p className="eyebrow">The rack</p>
            <h2 className="display mt-2 text-4xl md:text-5xl">Latest listings.</h2>
          </div>
          <Link
            to="/browse"
            className="hidden text-sm uppercase tracking-[0.18em] hover:text-primary md:inline"
          >
            View all →
          </Link>
        </div>

        {listings.length === 0 ? (
          <div className="py-24 text-center">
            <p className="display text-3xl">Nothing here yet.</p>
            <p className="mt-3 text-ink-soft">
              Be the first to{" "}
              <Link to="/sell" className="border-b border-ink pb-0.5">
                list an item
              </Link>
              .
            </p>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-2 gap-x-6 gap-y-12 md:grid-cols-3 lg:grid-cols-4">
            {listings.map((l) => (
              <ListingCard key={l.id} l={l as any} />
            ))}
          </div>
        )}
      </section>

      <footer className="border-t border-rule">
        <div className="mx-auto flex max-w-[1400px] flex-col gap-4 px-6 py-10 text-sm text-ink-soft md:flex-row md:items-center md:justify-between md:px-10">
          <p className="display text-2xl text-ink">
            Refyt<span className="text-primary">.</span>
          </p>
          <p>© 2026 · A quieter kind of second-hand.</p>
        </div>
      </footer>
    </div>
  );
}
