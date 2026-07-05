import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Nav } from "@/components/nav";
import { CATEGORIES } from "@/lib/categories";
import { useAuth } from "@/lib/auth";
import { uploadListingImage } from "@/lib/storage";
import { toast } from "sonner";

export const Route = createFileRoute("/sell")({
  component: Sell,
});

function Sell() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) navigate({ to: "/auth", replace: true });
  }, [loading, user, navigate]);

  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState<string>(CATEGORIES[0]);
  const [location, setLocation] = useState("");
  const [brand, setBrand] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);

  const addFiles = (list: FileList | null) => {
    if (!list) return;
    const next = [...files, ...Array.from(list)].slice(0, 4);
    setFiles(next);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (files.length === 0) {
      toast.error("Add at least one image.");
      return;
    }
    setBusy(true);
    try {
      const urls = await Promise.all(files.map((f) => uploadListingImage(user.id, f)));
      const { data, error } = await supabase
        .from("listings")
        .insert({
          seller_id: user.id,
          title,
          description: desc,
          price: Number(price),
          category,
          location,
          brand: brand || null,
          images: urls,
        })
        .select("id")
        .single();
      if (error) throw error;
      toast.success("Listed.");
      navigate({ to: "/listings/$id", params: { id: data.id } });
    } catch (e: any) {
      toast.error(e.message || "Couldn't post listing");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Nav />
      <div className="mx-auto max-w-3xl px-6 py-10 md:py-16">
        <p className="eyebrow">New listing</p>
        <h1 className="display mt-2 text-5xl">Sell an item.</h1>
        <p className="mt-3 max-w-xl text-ink-soft">
          One item at a time. Clear photos and an honest description that mentions size and
          condition.
        </p>

        <form onSubmit={submit} className="mt-12 space-y-10">
          {/* IMAGES */}
          <div>
            <p className="eyebrow">
              Photos <span className="normal-case tracking-normal text-ink-soft/70">up to 4</span>
            </p>
            <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
              {files.map((f, i) => (
                <div key={i} className="relative aspect-square overflow-hidden bg-secondary">
                  <img src={URL.createObjectURL(f)} alt="" className="h-full w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setFiles(files.filter((_, j) => j !== i))}
                    className="absolute right-1 top-1 h-6 w-6 bg-ink text-paper text-xs"
                  >
                    ×
                  </button>
                </div>
              ))}
              {files.length < 4 && (
                <label className="flex aspect-square cursor-pointer items-center justify-center border border-dashed border-ink/50 text-ink-soft hover:bg-secondary">
                  <span className="display text-3xl">+</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    hidden
                    onChange={(e) => addFiles(e.target.files)}
                  />
                </label>
              )}
            </div>
          </div>

          <Field
            label="Title"
            value={title}
            onChange={setTitle}
            required
            placeholder="Vintage Levi's 501, dark wash"
          />
          <Field
            label="Description"
            value={desc}
            onChange={setDesc}
            required
            textarea
            placeholder="Size 30, worn twice, small mark on inner hem. Selling because it doesn't fit."
          />

          <div className="grid gap-8 md:grid-cols-2">
            <div>
              <p className="eyebrow">Category</p>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-2 w-full border-b border-ink/40 bg-transparent py-2 outline-none focus:border-ink"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <Field
              label="Price (₹)"
              value={price}
              onChange={setPrice}
              required
              type="number"
              min={0}
              placeholder="1400"
            />
          </div>

          <div className="grid gap-8 md:grid-cols-2">
            <Field
              label="Location"
              value={location}
              onChange={setLocation}
              required
              placeholder="Mumbai"
            />
            <Field
              label="Brand (optional)"
              value={brand}
              onChange={setBrand}
              placeholder="Levi's"
            />
          </div>

          <div className="flex items-center gap-6">
            <button
              disabled={busy}
              className="bg-ink px-8 py-4 text-sm uppercase tracking-[0.2em] text-paper transition-colors hover:bg-primary disabled:opacity-50"
            >
              {busy ? "Posting…" : "Post listing →"}
            </button>
            <Link to="/" className="text-sm text-ink-soft hover:text-ink">
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}

type FieldProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange" | "value"> & {
  label: string;
  value: string;
  onChange: (v: string) => void;
  textarea?: boolean;
};
function Field({ label, value, onChange, textarea, ...rest }: FieldProps) {
  return (
    <label className="block">
      <span className="eyebrow">{label}</span>
      {textarea ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={5}
          placeholder={rest.placeholder as string | undefined}
          required={rest.required}
          className="mt-2 w-full resize-none border-b border-ink/40 bg-transparent py-2 outline-none focus:border-ink"
        />
      ) : (
        <input
          {...rest}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="mt-2 w-full border-b border-ink/40 bg-transparent py-2 outline-none focus:border-ink"
        />
      )}
    </label>
  );
}
