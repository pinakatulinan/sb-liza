"use client";

import type { SupabaseClient } from "@supabase/supabase-js";
import { Loader2, PackagePlus, Pencil } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import type { Product } from "@/lib/types";
import { cn } from "@/lib/utils";
import { ProductArt } from "../product/ProductArt";
import { DEMO_PRODUCTS } from "./demo";
import { withPhoto } from "./ProductEditor";
import { NOT_INSTALLED } from "./shared";

/** At or below this many, a product counts as running low. */
const LOW = 5;

const counted = (p: Product) => p.stock !== null && p.stock !== undefined;

/** Sold out first, then running low, then not counted, then the rest. */
const urgency = (p: Product) => (!counted(p) ? 2 : p.stock === 0 ? 0 : p.stock! <= LOW ? 1 : 3);

export function StockPanel({ supabase, active }: { supabase: SupabaseClient | null; active: boolean }) {
  const [products, setProducts] = useState<Product[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<{ id: string; mode: "add" | "set" } | null>(null);
  const [amount, setAmount] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    if (!supabase) {
      setProducts((ps) => ps ?? DEMO_PRODUCTS.map((p, i) => ({ ...p, stock: [12, 3, 0, null, 20][i % 5] })));
      return;
    }
    const { data, error } = await supabase.from("products").select("*").order("sort_order");
    if (error) {
      setError("Couldn't load the stock. Check your internet and try again.");
      setProducts((ps) => ps ?? []);
      return;
    }
    if (data.length && !("stock" in data[0])) {
      setError(NOT_INSTALLED);
      setProducts([]);
      return;
    }
    setError(null);
    setProducts(data as Product[]);
  }, [supabase]);

  // Orders change the stock, so get fresh numbers each time the tab is opened.
  useEffect(() => {
    if (active) load();
  }, [active, load]);

  function openForm(p: Product, mode: "add" | "set") {
    setForm({ id: p.id, mode });
    setAmount(mode === "set" && counted(p) ? String(p.stock) : "");
    setError(null);
  }

  async function save(e: React.FormEvent, p: Product) {
    e.preventDefault();
    if (!form) return;
    const n = Number(amount);
    const min = form.mode === "add" ? 1 : 0;
    if (amount.trim() === "" || !Number.isInteger(n) || n < min || n > 100000) {
      setError(`Please type a whole number, ${min} or higher.`);
      return;
    }
    setError(null);

    let stock: number | null = form.mode === "add" ? (p.stock ?? 0) + n : n;
    if (supabase) {
      setBusy(true);
      // "Add" happens inside the database, so an order arriving right now isn't overwritten.
      const { data, error } =
        form.mode === "add"
          ? await supabase.rpc("add_stock", { p_id: p.id, p_qty: n })
          : await supabase.from("products").update({ stock: n }).eq("id", p.id).select("stock").single();
      setBusy(false);
      if (error || data === null) {
        setError("That wasn't saved. Please try again.");
        return;
      }
      stock = form.mode === "add" ? (data as unknown as number) : (data as { stock: number }).stock;
    }
    setProducts((ps) => ps?.map((x) => (x.id === p.id ? { ...x, stock } : x)) ?? null);
    setForm(null);
  }

  if (!products) return <Loader2 className="mx-auto mt-16 size-8 animate-spin text-leaf-600" />;

  const sorted = [...products].sort((a, b) => urgency(a) - urgency(b) || a.sort_order - b.sort_order);
  const errorBox = error && <p role="alert" className="mt-4 rounded-2xl bg-red-50 p-4 font-medium text-red-700">{error}</p>;

  return (
    <div>
      <div className="grid grid-cols-2 gap-3">
        <Summary label="Running low" n={products.filter((p) => urgency(p) === 1).length} style="bg-gold-400/40" />
        <Summary label="Sold out" n={products.filter((p) => urgency(p) === 0).length} style="bg-red-100" />
      </div>
      <p className="mt-4 text-forest-900/70">The numbers go down by themselves when someone orders.</p>
      {!form && errorBox}

      <ul className="mt-4 space-y-4">
        {sorted.map((p) => (
          <li key={p.id} className="rounded-3xl bg-white p-4 ring-1 ring-forest-900/10">
            <div className="flex items-center gap-4">
              <div className="size-16 shrink-0 rounded-2xl bg-cream-100">
                <ProductArt product={withPhoto(p)} sizes="64px" />
              </div>
              <h3 className="min-w-0 flex-1 text-lg font-semibold leading-snug">
                {p.name}
                {!p.is_active && <span className="block text-sm font-normal text-forest-900/70">Hidden from the shop</span>}
              </h3>
              <div
                className={cn(
                  "min-w-20 shrink-0 rounded-2xl px-3 py-2 text-center",
                  ["bg-red-100 text-red-800", "bg-gold-400/40", "bg-cream-100", "bg-leaf-100"][urgency(p)],
                )}
              >
                {counted(p) ? (
                  <>
                    <div className="font-display text-3xl leading-none">{p.stock}</div>
                    <div className="mt-1 text-sm font-medium">{p.stock === 0 ? "Sold out" : p.stock! <= LOW ? "Low" : "left"}</div>
                  </>
                ) : (
                  <div className="text-sm font-medium">Not<br />counted</div>
                )}
              </div>
            </div>

            {form?.id === p.id ? (
              <form onSubmit={(e) => save(e, p)} className="mt-4 border-t border-forest-900/10 pt-4">
                <label className="block text-lg font-medium">
                  {form.mode === "add" ? "How many new ones arrived?" : "How many do you have now?"}
                  <input
                    autoFocus
                    type="number"
                    inputMode="numeric"
                    step={1}
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="mt-1 h-14 w-full rounded-2xl bg-cream-100 px-4 text-xl outline-none focus:ring-2 focus:ring-leaf-600"
                  />
                </label>
                {errorBox}
                <div className="mt-3 flex gap-2">
                  <button type="button" onClick={() => setForm(null)} className="h-13 flex-1 rounded-full font-semibold ring-1 ring-forest-900/20 hover:bg-cream-100">
                    Cancel
                  </button>
                  <button disabled={busy} className="flex h-13 flex-1 items-center justify-center gap-2 rounded-full bg-leaf-500 font-semibold hover:bg-leaf-400 disabled:opacity-60">
                    {busy && <Loader2 className="size-5 animate-spin" />} Save
                  </button>
                </div>
              </form>
            ) : (
              <div className="mt-4 grid grid-cols-2 gap-2">
                <button onClick={() => openForm(p, "set")} className="flex h-12 items-center justify-center gap-2 rounded-full font-semibold ring-1 ring-forest-900/20 hover:bg-cream-100">
                  <Pencil className="size-5" /> {counted(p) ? "Fix count" : "Count it"}
                </button>
                <button onClick={() => openForm(p, "add")} className="flex h-12 items-center justify-center gap-2 rounded-full bg-leaf-100 font-semibold hover:bg-leaf-400/50">
                  <PackagePlus className="size-5" /> Add stock
                </button>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Summary({ label, n, style }: { label: string; n: number; style: string }) {
  return (
    <div className={cn("rounded-3xl p-5", n ? style : "bg-cream-100")}>
      <div className="text-forest-900/75">{label}</div>
      <div className="mt-1 font-display text-3xl">{n}</div>
    </div>
  );
}
