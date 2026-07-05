import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Nav } from "@/components/nav";
import { formatPrice } from "@/lib/categories";
import { useAuth } from "@/lib/auth";
import { useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/listings/$id")({
  component: ListingDetail,
});

function ListingDetail() {
  const { id } = Route.useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [active, setActive] = useState(0);
  const [starting, setStarting] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["listing", id],
    queryFn: async () => {
      const { data: l, error } = await supabase
        .from("listings")
        .select("*")
        .eq("id", id)
        .maybeSingle();
      if (error) throw error;
      if (!l) return null;
      const { data: seller } = await supabase
        .from("profiles")
        .select("id,name,photo_url")
        .eq("id", l.seller_id)
        .maybeSingle();
      return { listing: l, seller };
    },
  });

  const startChat = async () => {
    if (!user) {
      navigate({ to: "/auth" });
      return;
    }
    if (!data?.listing) return;
    if (user.id === data.listing.seller_id) {
      toast.error("This is your own listing.");
      return;
    }
    setStarting(true);
    try {
      // Try find existing chat
      const { data: existing } = await supabase
        .from("chats")
        .select("id")
        .eq("listing_id", data.listing.id)
        .eq("buyer_id", user.id)
        .maybeSingle();
      let chatId = existing?.id;
      if (!chatId) {
        const { data: created, error } = await supabase
          .from("chats")
          .insert({
            listing_id: data.listing.id,
            buyer_id: user.id,
            seller_id: data.listing.seller_id,
          })
          .select("id")
          .single();
        if (error) throw error;
        chatId = created.id;
      }
      qc.invalidateQueries({ queryKey: ["chats"] });
      navigate({ to: "/chats/$chatId", params: { chatId } });
    } catch (e: any) {
      toast.error(e.message || "Couldn't start chat");
    } finally {
      setStarting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Nav />
        <div className="p-10 text-ink-soft">Loading…</div>
      </div>
    );
  }
  if (!data?.listing) {
    return (
      <div className="min-h-screen bg-background">
        <Nav />
        <div className="p-16 text-center">
          <p className="display text-4xl">Item not found.</p>
          <Link to="/browse" className="mt-6 inline-block border-b border-ink pb-0.5">
            Back to browse
          </Link>
        </div>
      </div>
    );
  }
  const { listing, seller } = data;
  const images: string[] = listing.images ?? [];

  return (
    <div className="min-h-screen bg-background">
      <Nav />
      <div className="mx-auto max-w-[1400px] px-6 py-10 md:px-10 md:py-14">
        <Link to="/browse" className="eyebrow inline-flex items-center gap-2">
          ← Browse
        </Link>

        <div className="mt-8 grid gap-10 md:grid-cols-[1.4fr_1fr] md:gap-16">
          {/* Images */}
          <div>
            <div className="aspect-[4/5] w-full overflow-hidden bg-secondary">
              {images[active] ? (
                <img
                  src={images[active]}
                  alt={listing.title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-ink-soft/50 display text-6xl">
                  ·
                </div>
              )}
            </div>
            {images.length > 1 && (
              <div className="mt-4 grid grid-cols-4 gap-3">
                {images.map((src, i) => (
                  <button
                    key={i}
                    onClick={() => setActive(i)}
                    className={
                      "aspect-square overflow-hidden bg-secondary transition-opacity " +
                      (i === active ? "opacity-100" : "opacity-60 hover:opacity-100")
                    }
                  >
                    <img src={src} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div className="md:sticky md:top-24 md:self-start">
            <p className="eyebrow">
              {listing.category}
              {listing.brand ? ` · ${listing.brand}` : ""}
            </p>
            <h1 className="display mt-3 text-4xl md:text-5xl leading-[1.02]">{listing.title}</h1>
            <p className="display mt-6 text-3xl">{formatPrice(listing.price)}</p>

            <div className="hairline my-8" />

            <p className="whitespace-pre-wrap text-[15px] leading-relaxed text-ink-soft">
              {listing.description || "No description."}
            </p>

            <div className="hairline my-8" />

            <dl className="grid grid-cols-2 gap-y-3 text-sm">
              <dt className="text-ink-soft">Location</dt>
              <dd>{listing.location}</dd>
              <dt className="text-ink-soft">Seller</dt>
              <dd>{seller?.name || "Unknown"}</dd>
              <dt className="text-ink-soft">Status</dt>
              <dd className={listing.status === "sold" ? "text-primary" : ""}>
                {listing.status === "sold" ? "Sold" : "Available"}
              </dd>
            </dl>

            {listing.status !== "sold" && (
              <button
                onClick={startChat}
                disabled={starting}
                className="mt-10 w-full bg-ink py-4 text-sm uppercase tracking-[0.2em] text-paper transition-colors hover:bg-primary disabled:opacity-50"
              >
                {starting ? "…" : "Contact seller →"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
