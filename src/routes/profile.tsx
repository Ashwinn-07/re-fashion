import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Nav } from "@/components/nav";
import { useAuth } from "@/lib/auth";
import { toast } from "sonner";

export const Route = createFileRoute("/profile")({
  component: Profile,
});

function Profile() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();

  useEffect(() => {
    if (!loading && !user) navigate({ to: "/auth", replace: true });
  }, [loading, user, navigate]);

  const { data: profile } = useQuery({
    queryKey: ["profile", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase.from("profiles").select("*").eq("id", user!.id).maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (profile) { setName(profile.name || ""); setPhone(profile.phone || ""); }
  }, [profile]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setBusy(true);
    const { error } = await supabase.from("profiles").upsert({
      id: user.id, name, phone: phone || null,
    });
    setBusy(false);
    if (error) return toast.error(error.message);
    toast.success("Saved");
    qc.invalidateQueries({ queryKey: ["profile"] });
  };

  const signOut = async () => {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  };

  return (
    <div className="min-h-screen bg-background">
      <Nav />
      <div className="mx-auto max-w-xl px-6 py-10 md:py-16">
        <p className="eyebrow">Account</p>
        <h1 className="display mt-2 text-5xl">Profile.</h1>

        <form onSubmit={save} className="mt-12 space-y-8">
          <Field label="Name" value={name} onChange={setName} required />
          <div>
            <p className="eyebrow">Email</p>
            <p className="mt-2 border-b border-ink/20 py-2 text-ink-soft">{user?.email}</p>
          </div>
          <Field label="Phone (optional, shared only after deal accepted)" value={phone} onChange={setPhone} />

          <button disabled={busy} className="bg-ink px-8 py-4 text-sm uppercase tracking-[0.2em] text-paper transition-colors hover:bg-primary disabled:opacity-50">
            {busy ? "…" : "Save changes"}
          </button>
        </form>

        <div className="hairline my-16" />
        <button onClick={signOut} className="text-sm uppercase tracking-[0.18em] text-destructive border-b border-destructive pb-0.5">
          Sign out
        </button>
      </div>
    </div>
  );
}

type FieldProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange" | "value"> & {
  label: string; value: string; onChange: (v: string) => void;
};
function Field({ label, value, onChange, ...rest }: FieldProps) {
  return (
    <label className="block">
      <span className="eyebrow">{label}</span>
      <input {...rest} value={value} onChange={(e) => onChange(e.target.value)}
        className="mt-2 w-full border-b border-ink/40 bg-transparent py-2 outline-none focus:border-ink" />
    </label>
  );
}
