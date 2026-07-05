import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Nav } from "@/components/nav";
import { useAuth } from "@/lib/auth";
import { useEffect } from "react";
import { formatPrice } from "@/lib/categories";

export const Route = createFileRoute("/chats/")({
  component: ChatsList,
});

function ChatsList() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) navigate({ to: "/auth", replace: true });
  }, [loading, user, navigate]);

  const { data: chats = [] } = useQuery({
    queryKey: ["chats", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("chats")
        .select("id, accepted, created_at, buyer_id, seller_id, listing:listings(id,title,price,images,status)")
        .or(`buyer_id.eq.${user!.id},seller_id.eq.${user!.id}`)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  return (
    <div className="min-h-screen bg-background">
      <Nav />
      <div className="mx-auto max-w-3xl px-6 py-10 md:py-16">
        <p className="eyebrow">Correspondence</p>
        <h1 className="display mt-2 text-5xl">Messages.</h1>

        {chats.length === 0 ? (
          <div className="py-24 text-center">
            <p className="display text-3xl">No conversations yet.</p>
            <Link to="/browse" className="mt-4 inline-block border-b border-ink pb-0.5">Browse listings →</Link>
          </div>
        ) : (
          <ul className="mt-10 divide-y divide-rule">
            {chats.map((c: any) => {
              const isSeller = c.seller_id === user?.id;
              return (
                <li key={c.id}>
                  <Link to="/chats/$chatId" params={{ chatId: c.id }}
                    className="grid grid-cols-[64px_1fr_auto] items-center gap-4 py-5 hover:bg-secondary/50">
                    <div className="aspect-square overflow-hidden bg-secondary">
                      {c.listing?.images?.[0] && <img src={c.listing.images[0]} className="h-full w-full object-cover" alt="" />}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-[15px]">{c.listing?.title || "Listing removed"}</p>
                      <p className="mt-0.5 text-xs text-ink-soft">
                        {isSeller ? "Buyer inquiry" : "You inquired"}
                        {c.accepted && <span className="ml-2 text-primary">· Deal accepted</span>}
                      </p>
                    </div>
                    {c.listing && <span className="display text-base">{formatPrice(c.listing.price)}</span>}
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
