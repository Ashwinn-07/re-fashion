import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { toast } from "sonner";

export const Route = createFileRoute("/auth")({
  component: AuthPage,
});

function AuthPage() {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && user) navigate({ to: "/", replace: true });
  }, [loading, user, navigate]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { name }, emailRedirectTo: window.location.origin },
        });
        if (error) throw error;
        toast.success("Welcome to Refyt.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
      navigate({ to: "/", replace: true });
    } catch (err: any) {
      toast.error(err.message || "Something went wrong");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto grid min-h-screen max-w-[1400px] md:grid-cols-2">
        <div className="hidden border-r border-rule p-10 md:flex md:flex-col md:justify-between">
          <Link to="/" className="display text-2xl">
            Refyt<span className="text-primary">.</span>
          </Link>
          <div>
            <p className="eyebrow">Manifesto</p>
            <p className="display mt-4 text-4xl leading-tight">
              Nothing new.
              <br />
              Everything <em className="italic">worth</em>
              <br />
              wearing again.
            </p>
          </div>
          <p className="eyebrow">№01 / FW-26</p>
        </div>

        <div className="flex items-center justify-center p-8 md:p-16">
          <form onSubmit={submit} className="w-full max-w-sm">
            <Link to="/" className="display mb-8 inline-block text-xl md:hidden">
              Refyt<span className="text-primary">.</span>
            </Link>
            <p className="eyebrow">{mode === "signin" ? "Members" : "Join"}</p>
            <h1 className="display mt-2 text-4xl">
              {mode === "signin" ? "Sign in." : "Create account."}
            </h1>

            <div className="mt-10 space-y-6">
              {mode === "signup" && (
                <Field label="Name" value={name} onChange={setName} required autoComplete="name" />
              )}
              <Field
                label="Email"
                value={email}
                onChange={setEmail}
                required
                type="email"
                autoComplete="email"
              />
              <Field
                label="Password"
                value={password}
                onChange={setPassword}
                required
                type="password"
                minLength={6}
                autoComplete={mode === "signup" ? "new-password" : "current-password"}
              />
            </div>

            <button
              disabled={busy}
              className="mt-10 w-full bg-ink py-4 text-sm uppercase tracking-[0.2em] text-paper transition-colors hover:bg-primary disabled:opacity-50"
            >
              {busy ? "…" : mode === "signin" ? "Sign in" : "Create account"}
            </button>

            <p className="mt-8 text-sm text-ink-soft">
              {mode === "signin" ? "New here? " : "Already a member? "}
              <button
                type="button"
                onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
                className="border-b border-ink pb-0.5 text-ink"
              >
                {mode === "signin" ? "Create an account" : "Sign in"}
              </button>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}

type FieldProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange" | "value"> & {
  label: string;
  value: string;
  onChange: (v: string) => void;
};
function Field({ label, value, onChange, ...rest }: FieldProps) {
  return (
    <label className="block">
      <span className="eyebrow">{label}</span>
      <input
        {...rest}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-2 w-full border-b border-ink/40 bg-transparent py-2 text-base outline-none focus:border-ink"
      />
    </label>
  );
}
