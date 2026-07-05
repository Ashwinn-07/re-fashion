import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Nav } from "@/components/nav";
import { useAuth } from "@/lib/auth";
import { formatPrice } from "@/lib/categories";
import { useEffect } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/my-listings")({
  component: MyListings,
});

function MyListings() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();

  useEffect(() => {
    if (!loading && !user) navigate({ to: "/auth", replace: true });
  }, [loading, user, navigate]);

  const { data: listings = [] } = useQuery({
    queryKey: ["listings", "mine", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("listings").select("*")
        .eq("seller_id", user!.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  const markSold = async (id: string) => {
    const { error } = await supabase.from("listings").update({ status: "sold" }).eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Marked as sold");
    qc.invalidateQueries({ queryKey: ["listings"] });
  };

  const del = async (id: string) => {
    if (!confirm("Delete this listing?")) return;
    const { error } = await supabase.from("listings").delete().eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Deleted");
    qc.invalidateQueries({ queryKey: ["listings"] });
  };

  return (
    <div className="min-h-screen bg-background">
      <Nav />
      <div className="mx-auto max-w-[1200px] px-6 py-10 md:px-10 md:py-14">
        <div className="flex items-end justify-between border-b border-rule pb-6">
          <div>
            <p className="eyebrow">Wardrobe</p>
            <h1 className="display mt-2 text-5xl">My listings.</h1>
          </div>
          <Link to="/sell" className="bg-ink px-5 py-3 text-xs uppercase tracking-[0.2em] text-paper hover:bg-primary">
            + New listing
          </Link>
        </div>

        {listings.length === 0 ? (
          <div className="py-24 text-center">
            <p className="display text-3xl">Nothing listed yet.</p>
            <Link to="/sell" className="mt-4 inline-block border-b border-ink pb-0.5">Post your first item →</Link>
          </div>
        ) : (
          <ul className="mt-10 divide-y divide-rule">
            {listings.map((l) => (
              <li key={l.id} className="grid grid-cols-[80px_1fr_auto] items-center gap-6 py-6 md:grid-cols-[100px_1fr_auto]">
                <Link to="/listings/$id" params={{ id: l.id }} className="aspect-square overflow-hidden bg-secondary">
                  {l.images?.[0] && <img src={l.images[0]} alt="" className="h-full w-full object-cover" />}
                </Link>
                <div className="min-w-0">
                  <Link to="/listings/$id" params={{ id: l.id }} className="block truncate text-lg">
                    {l.title}
                  </Link>
                  <p className="mt-1 text-sm text-ink-soft">
                    {formatPrice(l.price)} · {l.category}
                    {l.status === "sold" && <span className="ml-2 text-primary">· Sold</span>}
                  </p>
                </div>
                <div className="flex gap-4 text-xs uppercase tracking-[0.15em]">
                  {l.status !== "sold" && (
                    <button onClick={() => markSold(l.id)} className="border-b border-ink pb-0.5">Mark sold</button>
                  )}
                  <button onClick={() => del(l.id)} className="border-b border-destructive pb-0.5 text-destructive">Delete</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
