import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Nav } from "@/components/nav";
import { useAuth } from "@/lib/auth";
import { useEffect, useRef, useState } from "react";
import { formatPrice } from "@/lib/categories";
import { toast } from "sonner";

export const Route = createFileRoute("/chats/$chatId")({
  component: ChatPage,
});

function ChatPage() {
  const { chatId } = Route.useParams();
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [text, setText] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!loading && !user) navigate({ to: "/auth", replace: true });
  }, [loading, user, navigate]);

  const { data } = useQuery({
    queryKey: ["chat", chatId],
    enabled: !!user,
    queryFn: async () => {
      const { data: chat, error } = await supabase
        .from("chats")
        .select("*, listing:listings(id,title,price,images,seller_id)")
        .eq("id", chatId)
        .maybeSingle();
      if (error) throw error;
      if (!chat) return null;
      const { data: profs } = await supabase
        .from("profiles")
        .select("id,name,phone")
        .in("id", [chat.buyer_id, chat.seller_id]);
      const buyer = profs?.find((p) => p.id === chat.buyer_id) ?? null;
      const seller = profs?.find((p) => p.id === chat.seller_id) ?? null;
      return { ...chat, buyer, seller };
    },
  });

  const { data: messages = [] } = useQuery({
    queryKey: ["messages", chatId],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("messages")
        .select("*")
        .eq("chat_id", chatId)
        .order("created_at");
      if (error) throw error;
      return data ?? [];
    },
  });

  // Realtime
  useEffect(() => {
    if (!user) return;
    const channel = supabase
      .channel(`chat:${chatId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages", filter: `chat_id=eq.${chatId}` },
        () => qc.invalidateQueries({ queryKey: ["messages", chatId] }),
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "chats", filter: `id=eq.${chatId}` },
        () => qc.invalidateQueries({ queryKey: ["chat", chatId] }),
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [chatId, qc, user]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !text.trim()) return;
    const body = text.trim();
    setText("");
    const { error } = await supabase.from("messages").insert({
      chat_id: chatId,
      sender_id: user.id,
      text: body,
    });
    if (error) {
      toast.error(error.message);
      setText(body);
    }
  };

  const acceptDeal = async () => {
    const { error } = await supabase.from("chats").update({ accepted: true }).eq("id", chatId);
    if (error) return toast.error(error.message);
    toast.success("Deal accepted. Phone numbers shared.");
    qc.invalidateQueries({ queryKey: ["chat", chatId] });
  };

  if (!data) {
    return (
      <div className="min-h-screen bg-background">
        <Nav />
        <div className="p-10 text-ink-soft">Loading…</div>
      </div>
    );
  }

  const isSeller = data.seller_id === user?.id;
  const other = isSeller ? data.buyer : data.seller;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Nav />
      <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-6 py-6 md:py-10">
        <Link to="/chats" className="eyebrow">
          ← All messages
        </Link>

        {/* Listing header */}
        <Link
          to="/listings/$id"
          params={{ id: data.listing.id }}
          className="mt-4 flex items-center gap-4 border-b border-rule pb-6"
        >
          <div className="h-16 w-16 overflow-hidden bg-secondary">
            {data.listing.images?.[0] && (
              <img src={data.listing.images[0]} className="h-full w-full object-cover" alt="" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="eyebrow">
              {isSeller ? "Chat with buyer" : "Chat with seller"} · {other?.name || "Unknown"}
            </p>
            <p className="truncate mt-1">{data.listing.title}</p>
          </div>
          <span className="display text-xl">{formatPrice(data.listing.price)}</span>
        </Link>

        {/* Deal accepted panel */}
        {data.accepted && (
          <div className="mt-6 border border-primary bg-primary/5 p-5">
            <p className="eyebrow text-primary">Deal accepted</p>
            <p className="mt-2 text-sm">
              Contact info exchanged. Coordinate pickup or delivery directly.
            </p>
            <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-ink-soft text-xs uppercase tracking-wider">Buyer</p>
                <p className="mt-1">{data.buyer?.name}</p>
                <p className="text-ink-soft">{data.buyer?.phone || "No phone set"}</p>
              </div>
              <div>
                <p className="text-ink-soft text-xs uppercase tracking-wider">Seller</p>
                <p className="mt-1">{data.seller?.name}</p>
                <p className="text-ink-soft">{data.seller?.phone || "No phone set"}</p>
              </div>
            </div>
          </div>
        )}

        {/* Messages */}
        <div className="mt-6 flex-1 space-y-3 overflow-y-auto pb-4">
          {messages.length === 0 && (
            <p className="py-16 text-center text-ink-soft text-sm">
              Say hello and ask if it's still available, or propose a price.
            </p>
          )}
          {messages.map((m: any) => {
            const mine = m.sender_id === user?.id;
            return (
              <div key={m.id} className={"flex " + (mine ? "justify-end" : "justify-start")}>
                <div
                  className={
                    "max-w-[80%] px-4 py-2.5 text-[15px] leading-snug " +
                    (mine ? "bg-ink text-paper" : "bg-secondary text-ink")
                  }
                >
                  {m.text}
                </div>
              </div>
            );
          })}
          <div ref={endRef} />
        </div>

        {/* Composer + accept */}
        <div className="border-t border-rule pt-4">
          {isSeller && !data.accepted && (
            <button
              onClick={acceptDeal}
              className="mb-3 w-full border border-primary py-3 text-xs uppercase tracking-[0.2em] text-primary hover:bg-primary hover:text-paper"
            >
              Accept deal & share phone numbers
            </button>
          )}
          <form onSubmit={send} className="flex items-center gap-3">
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Write a message…"
              className="flex-1 border-b border-ink/40 bg-transparent py-2 outline-none focus:border-ink"
            />
            <button className="bg-ink px-5 py-2.5 text-xs uppercase tracking-[0.2em] text-paper hover:bg-primary">
              Send
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
