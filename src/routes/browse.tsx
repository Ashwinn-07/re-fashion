import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Nav } from "@/components/nav";
import { ListingCard } from "@/components/listing-card";
import { CATEGORIES } from "@/lib/categories";
import { z } from "zod";
import { useState, useEffect } from "react";

const search = z.object({
  q: z.string().optional(),
  category: z.string().optional(),
  min: z.coerce.number().optional(),
  max: z.coerce.number().optional(),
});

export const Route = createFileRoute("/browse")({
  component: Browse,
  validateSearch: search,
});

function Browse() {
  const sp = Route.useSearch();
  const navigate = Route.useNavigate();
  const [q, setQ] = useState(sp.q ?? "");
  const [min, setMin] = useState<string>(sp.min?.toString() ?? "");
  const [max, setMax] = useState<string>(sp.max?.toString() ?? "");

  useEffect(() => {
    setQ(sp.q ?? "");
  }, [sp.q]);

  const { data: listings = [], isLoading } = useQuery({
    queryKey: ["listings", "browse", sp],
    queryFn: async () => {
      let query = supabase
        .from("listings")
        .select("id,title,price,category,location,images,status")
        .eq("status", "active")
        .order("created_at", { ascending: false })
        .limit(60);
      if (sp.q) query = query.ilike("title", `%${sp.q}%`);
      if (sp.category) query = query.eq("category", sp.category);
      if (sp.min !== undefined) query = query.gte("price", sp.min);
      if (sp.max !== undefined) query = query.lte("price", sp.max);
      const { data, error } = await query;
      if (error) throw error;
      return data ?? [];
    },
  });

  const apply = (patch: Partial<z.infer<typeof search>>) => {
    navigate({ search: (prev: any) => ({ ...prev, ...patch }), replace: true });
  };

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    apply({
      q: q || undefined,
      min: min ? Number(min) : undefined,
      max: max ? Number(max) : undefined,
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <Nav />
      <div className="mx-auto max-w-[1400px] px-6 py-10 md:px-10 md:py-14">
        <div className="flex flex-col gap-6 border-b border-rule pb-8 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow">The archive</p>
            <h1 className="display mt-2 text-5xl md:text-6xl">Browse.</h1>
          </div>
          <form
            onSubmit={submitSearch}
            className="flex w-full max-w-md items-center border-b border-ink"
          >
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search titles…"
              className="w-full bg-transparent py-2 text-sm outline-none placeholder:text-ink-soft/60"
            />
            <button className="eyebrow px-2">Search</button>
          </form>
        </div>

        <div className="mt-10 grid gap-10 md:grid-cols-[220px_1fr]">
          <aside className="space-y-8">
            <div>
              <p className="eyebrow">Category</p>
              <ul className="mt-4 space-y-2 text-sm">
                <li>
                  <button
                    onClick={() => apply({ category: undefined })}
                    className={sp.category ? "text-ink-soft hover:text-ink" : "border-b border-ink"}
                  >
                    All
                  </button>
                </li>
                {CATEGORIES.map((c) => (
                  <li key={c}>
                    <button
                      onClick={() => apply({ category: c })}
                      className={
                        sp.category === c ? "border-b border-ink" : "text-ink-soft hover:text-ink"
                      }
                    >
                      {c}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="eyebrow">Price</p>
              <form onSubmit={submitSearch} className="mt-4 space-y-3 text-sm">
                <label className="block">
                  <span className="text-xs text-ink-soft">Min</span>
                  <input
                    value={min}
                    onChange={(e) => setMin(e.target.value)}
                    type="number"
                    min={0}
                    className="mt-1 w-full border-b border-ink/40 bg-transparent py-1 outline-none focus:border-ink"
                  />
                </label>
                <label className="block">
                  <span className="text-xs text-ink-soft">Max</span>
                  <input
                    value={max}
                    onChange={(e) => setMax(e.target.value)}
                    type="number"
                    min={0}
                    className="mt-1 w-full border-b border-ink/40 bg-transparent py-1 outline-none focus:border-ink"
                  />
                </label>
                <button className="eyebrow border-b border-ink pb-0.5">Apply →</button>
              </form>
            </div>
          </aside>

          <div>
            {isLoading ? (
              <p className="text-ink-soft">Loading…</p>
            ) : listings.length === 0 ? (
              <div className="py-24 text-center">
                <p className="display text-3xl">Nothing matches.</p>
                <p className="mt-3 text-ink-soft">
                  Try a different filter or{" "}
                  <Link to="/sell" className="border-b border-ink pb-0.5">
                    list something yourself
                  </Link>
                  .
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-x-6 gap-y-12 md:grid-cols-3">
                {listings.map((l) => (
                  <ListingCard key={l.id} l={l as any} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
