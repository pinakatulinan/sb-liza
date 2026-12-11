"use client";

import type { SupabaseClient } from "@supabase/supabase-js";
import { Camera, Check, Loader2 } from "lucide-react";
import { useState } from "react";
import { PRODUCT_PHOTOS } from "@/lib/product-photos";
import { CATEGORY_LABELS, type Category, type Product } from "@/lib/types";
import { ProductArt } from "../product/ProductArt";

/** Adds the photo that ships with the site when none was uploaded. */
export const withPhoto = (p: Product): Product => ({
  ...p,
  image_url: p.image_url || PRODUCT_PHOTOS[p.slug]?.[0].src || null,
});

const field = "mt-1 w-full rounded-2xl bg-cream-100 px-4 text-lg outline-none focus:ring-2 focus:ring-leaf-600";

const BLANK: Product = {
  id: "",
  slug: "",
  name: "",
  category: "barley",
  size: "",
  price: 0,
  short_description: "",
  description: "",
  benefits: [],
  voice_script: "",
  image_url: null,
  accent: "#4f9a37",
  is_featured: false,
  is_active: true,
  sort_order: 100,
};

const toSlug = (name: string) =>
  name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

/** Phone photos are huge, so shrink them before uploading. */
async function shrink(file: File): Promise<Blob> {
  const img = await createImageBitmap(file);
  const scale = Math.min(1, 1400 / Math.max(img.width, img.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(img.width * scale);
  canvas.height = Math.round(img.height * scale);
  canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
  // PNG keeps see-through backgrounds; everything else becomes JPEG.
  const type = file.type === "image/png" ? "image/png" : "image/jpeg";
  return new Promise((ok, fail) => canvas.toBlob((b) => (b ? ok(b) : fail(new Error("no image"))), type, 0.85));
}

export function ProductEditor({
  supabase,
  product,
  nextSort,
  onSaved,
  onCancel,
}: {
  supabase: SupabaseClient | null;
  product: Product | null;
  nextSort: number;
  onSaved: (p: Product) => void;
  onCancel: () => void;
}) {
  const [p, setP] = useState<Product>(product ?? { ...BLANK, sort_order: nextSort });
  const [price, setPrice] = useState(product ? String(product.price) : "");
  const [benefits, setBenefits] = useState((product?.benefits ?? []).join("\n"));
  const [busy, setBusy] = useState<"photo" | "save" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const set = (patch: Partial<Product>) => setP((x) => ({ ...x, ...patch }));

  async function pickPhoto(file: File | undefined) {
    if (!file) return;
    setError(null);
    setBusy("photo");
    try {
      const blob = await shrink(file);
      if (!supabase) {
        set({ image_url: URL.createObjectURL(blob) });
      } else {
        const name = `${crypto.randomUUID()}.${blob.type === "image/png" ? "png" : "jpg"}`;
        const bucket = supabase.storage.from("product-images");
        const { error } = await bucket.upload(name, blob, { contentType: blob.type, cacheControl: "31536000" });
        if (error) throw error;
        set({ image_url: bucket.getPublicUrl(name).data.publicUrl });
      }
    } catch {
      setError("Couldn't add that photo. Please try another one.");
    }
    setBusy(null);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const amount = Number(price);
    const name = p.name.trim();
    if (name.length < 2) return setError("Please type the product name.");
    if (!(amount > 0)) return setError("Please type a price higher than 0.");

    const description = p.description.trim();
    const values = {
      name,
      category: p.category,
      size: p.size?.trim() || null,
      price: amount,
      short_description: p.short_description.trim(),
      description,
      benefits: benefits.split("\n").map((b) => b.trim()).filter(Boolean),
      // The narrator always needs something to read.
      voice_script: p.voice_script.trim() || `This is ${name}. ${description}`.trim(),
      image_url: p.image_url,
      is_featured: p.is_featured,
    };

    if (!supabase) {
      onSaved({ ...p, ...values, id: p.id || crypto.randomUUID(), slug: p.slug || toSlug(name) });
      return;
    }

    setBusy("save");
    const query = product
      ? supabase.from("products").update(values).eq("id", product.id)
      : supabase.from("products").insert({
          ...values,
          slug: toSlug(name) || crypto.randomUUID(),
          accent: p.accent,
          sort_order: nextSort,
        });
    // .single() makes a blocked save an error instead of a silent no-op.
    const { data, error } = await query.select("*").single();
    setBusy(null);
    if (error || !data) {
      setError(
        error?.code === "23505"
          ? "There is already a product with this name. Please use a different name."
          : "Couldn't save. Check your internet and try again.",
      );
      return;
    }
    onSaved({ ...(data as Product), price: Number(data.price) });
  }

  return (
    <form onSubmit={save} className="mt-5 space-y-4 border-t border-forest-900/10 pt-5">
      <div className="flex items-center gap-4">
        <div className="size-28 shrink-0 rounded-2xl bg-cream-100">
          <ProductArt product={withPhoto(p)} sizes="112px" />
        </div>
        <label className="flex h-13 cursor-pointer items-center gap-2 rounded-full px-5 font-semibold ring-1 ring-forest-900/20 focus-within:ring-2 focus-within:ring-leaf-600 hover:bg-cream-100">
          {busy === "photo" ? <Loader2 className="size-5 animate-spin" /> : <Camera className="size-5" />}
          {busy === "photo" ? "Adding…" : product ? "Change photo" : "Add photo"}
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            disabled={busy !== null}
            onChange={(e) => {
              pickPhoto(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
        </label>
      </div>

      <label className="block font-medium">
        Product name
        <input name="name" value={p.name} onChange={(e) => set({ name: e.target.value })} maxLength={100} className={`${field} h-14`} />
      </label>

      <div className="grid gap-4 sm:grid-cols-3">
        <label className="block font-medium">
          Price (₱)
          <input name="price" type="number" inputMode="decimal" min={0} step="any" value={price} onChange={(e) => setPrice(e.target.value)} className={`${field} h-14`} />
        </label>
        <label className="block font-medium">
          Size
          <input name="size" value={p.size ?? ""} onChange={(e) => set({ size: e.target.value })} placeholder="e.g. 200 g" className={`${field} h-14`} />
        </label>
        <label className="block font-medium">
          Group
          <select value={p.category} onChange={(e) => set({ category: e.target.value as Category })} className={`${field} h-14`}>
            {(Object.keys(CATEGORY_LABELS) as Category[]).map((c) => (
              <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>
            ))}
          </select>
        </label>
      </div>

      <label className="block font-medium">
        Description
        <textarea rows={3} value={p.description} onChange={(e) => set({ description: e.target.value })} className={`${field} py-3`} />
      </label>

      <label className="flex min-h-12 items-center gap-3 text-lg font-medium">
        <input type="checkbox" checked={p.is_featured} onChange={(e) => set({ is_featured: e.target.checked })} className="size-6 accent-leaf-600" />
        Show on the home page as a best-seller
      </label>

      <details>
        <summary className="cursor-pointer py-2 font-semibold">More: short summary, good points and voice</summary>
        <div className="mt-2 space-y-4">
          <label className="block font-medium">
            Short summary
            <input value={p.short_description} onChange={(e) => set({ short_description: e.target.value })} className={`${field} h-14`} />
          </label>
          <label className="block font-medium">
            Good points (one on each line)
            <textarea rows={4} value={benefits} onChange={(e) => setBenefits(e.target.value)} className={`${field} py-3`} />
          </label>
          <label className="block font-medium">
            What the voice says
            <textarea rows={5} value={p.voice_script} onChange={(e) => set({ voice_script: e.target.value })} className={`${field} py-3`} />
          </label>
          <p className="text-forest-900/70">
            If you change these words, the natural voice has to be recorded again. Until then, the
            customer&apos;s own phone or computer voice reads them.
          </p>
        </div>
      </details>

      {error && <p role="alert" className="rounded-2xl bg-red-50 p-4 font-medium text-red-700">{error}</p>}

      <div className="flex gap-2">
        <button type="button" onClick={onCancel} className="h-14 flex-1 rounded-full font-semibold ring-1 ring-forest-900/20 hover:bg-cream-100">
          Cancel
        </button>
        <button disabled={busy !== null} className="flex h-14 flex-[2] items-center justify-center gap-2 rounded-full bg-leaf-500 text-lg font-semibold hover:bg-leaf-400 disabled:opacity-60">
          {busy === "save" ? <Loader2 className="size-5 animate-spin" /> : <Check className="size-5" />} Save
        </button>
      </div>
    </form>
  );
}
