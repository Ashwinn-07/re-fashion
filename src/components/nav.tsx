import { Link, useNavigate } from "@tanstack/react-router";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

export function Nav() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [q, setQ] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate({ to: "/browse", search: { q: q || undefined } as any });
  };

  const signOut = async () => {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    setMenuOpen(false);
    navigate({ to: "/auth", replace: true });
  };

  return (
    <header className="sticky top-0 z-40 border-b border-rule bg-paper/85 backdrop-blur">
      <div className="mx-auto flex max-w-[1400px] items-center gap-6 px-6 py-4 md:gap-10 md:px-10">
        <Link to="/" className="display text-2xl leading-none tracking-tight">
          Refyt<span className="text-primary">.</span>
        </Link>

        <form onSubmit={onSearch} className="hidden flex-1 max-w-xl md:block">
          <div className="flex items-center border-b border-ink/40 focus-within:border-ink transition-colors">
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search for a leather jacket, a slip dress…"
              className="w-full bg-transparent py-2 text-sm outline-none placeholder:text-ink-soft/60"
            />
            <button type="submit" className="eyebrow px-2">
              Go
            </button>
          </div>
        </form>

        <nav className="ml-auto flex items-center gap-6 text-sm">
          <Link to="/browse" className="hidden hover:text-primary md:inline">
            Browse
          </Link>
          <Link
            to="/sell"
            className="hidden border border-ink px-4 py-2 text-xs uppercase tracking-[0.18em] transition-colors hover:bg-ink hover:text-paper md:inline-block"
          >
            Sell an item
          </Link>
          {loading ? null : user ? (
            <div className="relative">
              <button
                onClick={() => setMenuOpen((o) => !o)}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-ink text-xs uppercase"
              >
                {(user.email || "?").slice(0, 1)}
              </button>
              {menuOpen && (
                <div className="absolute right-0 mt-2 w-48 border border-ink bg-paper py-2 text-sm shadow-[0_10px_30px_-15px_rgba(0,0,0,0.3)]">
                  <Link
                    to="/my-listings"
                    onClick={() => setMenuOpen(false)}
                    className="block px-4 py-2 hover:bg-secondary"
                  >
                    My listings
                  </Link>
                  <Link
                    to="/chats"
                    onClick={() => setMenuOpen(false)}
                    className="block px-4 py-2 hover:bg-secondary"
                  >
                    Messages
                  </Link>
                  <Link
                    to="/profile"
                    onClick={() => setMenuOpen(false)}
                    className="block px-4 py-2 hover:bg-secondary"
                  >
                    Profile
                  </Link>
                  <Link
                    to="/sell"
                    onClick={() => setMenuOpen(false)}
                    className="block px-4 py-2 hover:bg-secondary md:hidden"
                  >
                    Sell
                  </Link>
                  <div className="hairline my-2" />
                  <button
                    onClick={signOut}
                    className="w-full px-4 py-2 text-left hover:bg-secondary"
                  >
                    Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/auth" className="hover:text-primary">
              Sign in
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
