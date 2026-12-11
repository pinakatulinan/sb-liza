"use client";

import type { SupabaseClient } from "@supabase/supabase-js";
import { Eye, EyeOff, Loader2, Pencil, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import type { Product } from "@/lib/types";
import { cn, formatPeso } from "@/lib/utils";
import { ProductArt } from "../product/ProductArt";
import { DEMO_PRODUCTS } from "./demo";
import { ProductEditor, withPhoto } from "./ProductEditor";

export function ProductsPanel({ supabase }: { supabase: SupabaseClient | null }) {
  const [products, setProducts] = useState<Product[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<string | null>(null); // product id, or "new"

  useEffect(() => {
    if (!supabase) {
      setProducts(DEMO_PRODUCTS);
      return;
    }
    supabase
      .from("products")
      .select("*")
      .order("sort_order")
      .then(({ data, error }) => {
        if (error) setError("Couldn't load the products. Check your internet and reload the page.");
        setProducts(((data as Product[]) ?? []).map((p) => ({ ...p, price: Number(p.price) })));
      });
  }, [supabase]);

  async function toggleVisible(p: Product) {
    const put = (is_active: boolean) =>
      setProducts((ps) => ps?.map((x) => (x.id === p.id ? { ...x, is_active } : x)) ?? null);
    setError(null);
    put(!p.is_active);
    if (!supabase) return;
    const { error } = await supabase
      .from("products")
      .update({ is_active: !p.is_active })
      .eq("id", p.id)
      .select("id")
      .single();
    if (error) {
      put(p.is_active);
      setError("That change wasn't saved. Please try again.");
    }
  }

  function onSaved(p: Product) {
    setProducts((ps) =>
      ps?.some((x) => x.id === p.id) ? ps.map((x) => (x.id === p.id ? p : x)) : [...(ps ?? []), p],
    );
    setEditing(null);
  }

  if (!products) return <Loader2 className="mx-auto mt-16 size-8 animate-spin text-leaf-600" />;

  return (
    <div>
      {editing === "new" ? (
        <div className="rounded-3xl bg-white p-5 ring-2 ring-leaf-500">
          <h2 className="font-display text-2xl">Add a product</h2>
          <ProductEditor
            supabase={supabase}
            product={null}
            nextSort={Math.max(0, ...products.map((p) => p.sort_order)) + 1}
            onSaved={onSaved}
            onCancel={() => setEditing(null)}
          />
        </div>
      ) : (
        <button
          onClick={() => setEditing("new")}
          className="flex h-14 w-full items-center justify-center gap-2 rounded-full bg-leaf-500 text-lg font-semibold hover:bg-leaf-400"
        >
          <Plus className="size-6" /> Add a product
        </button>
      )}

      <p className="mt-4 text-forest-900/70">
        Tap <b>Showing</b> to hide a product, for example when it&apos;s out of stock. Changes reach
        the shop after about a minute.
      </p>
      {error && <p role="alert" className="mt-4 rounded-2xl bg-red-50 p-4 font-medium text-red-700">{error}</p>}

      <ul className="mt-4 space-y-4">
        {products.map((p) => (
          <li key={p.id} className={cn("rounded-3xl bg-white p-4", editing === p.id ? "ring-2 ring-leaf-500" : "ring-1 ring-forest-900/10")}>
            <div className="flex items-center gap-4">
              <div className={cn("size-20 shrink-0 rounded-2xl bg-cream-100", !p.is_active && "opacity-40")}>
                <ProductArt product={withPhoto(p)} sizes="80px" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-lg font-semibold leading-snug">{p.name}</h3>
                <p className="text-forest-900/70">{p.size}</p>
                <p className="text-xl font-semibold">{formatPeso(p.price)}</p>
              </div>
            </div>
            {editing === p.id ? (
              <ProductEditor
                supabase={supabase}
                product={p}
                nextSort={p.sort_order}
                onSaved={onSaved}
                onCancel={() => setEditing(null)}
              />
            ) : (
              <div className="mt-4 grid grid-cols-2 gap-2">
                <button
                  onClick={() => setEditing(p.id)}
                  className="flex h-12 items-center justify-center gap-2 rounded-full font-semibold ring-1 ring-forest-900/20 hover:bg-cream-100"
                >
                  <Pencil className="size-5" /> Edit
                </button>
                <button
                  onClick={() => toggleVisible(p)}
                  aria-label={`${p.name} is ${p.is_active ? "showing in" : "hidden from"} the shop. Tap to change.`}
                  className={cn("flex h-12 items-center justify-center gap-2 rounded-full font-semibold", p.is_active ? "bg-leaf-100" : "bg-cream-200")}
                >
                  {p.is_active ? <Eye className="size-5" /> : <EyeOff className="size-5" />}
                  {p.is_active ? "Showing" : "Hidden"}
                </button>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
