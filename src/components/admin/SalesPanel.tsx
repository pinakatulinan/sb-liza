"use client";

import type { SupabaseClient } from "@supabase/supabase-js";
import { Check, Loader2, Minus, Plus } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { PAYMENT_LABELS, type Order, type PaymentMethod, type Product } from "@/lib/types";
import { cn, formatPeso } from "@/lib/utils";
import { DEMO_PRODUCTS, makeDemoOrders } from "./demo";
import { NOT_INSTALLED, saleDate } from "./shared";

const PERIODS = [
  ["today", "Today"],
  ["week", "Last 7 days"],
  ["month", "This month"],
  ["lastMonth", "Last month"],
  ["year", "This year"],
] as const;
type Period = (typeof PERIODS)[number][0];

/** Start (included) and end (not included) of a period. */
function range(period: Period): [Date, Date] {
  const now = new Date();
  const [y, m, d] = [now.getFullYear(), now.getMonth(), now.getDate()];
  const tomorrow = new Date(y, m, d + 1);
  switch (period) {
    case "today":
      return [new Date(y, m, d), tomorrow];
    case "week":
      return [new Date(y, m, d - 6), tomorrow];
    case "month":
      return [new Date(y, m, 1), tomorrow];
    case "lastMonth":
      return [new Date(y, m - 1, 1), new Date(y, m, 1)];
    case "year":
      return [new Date(y, 0, 1), tomorrow];
  }
}

/** Supabase returns at most 1000 rows at a time. */
async function fetchSales(supabase: SupabaseClient, from: Date, to: Date) {
  const all: Order[] = [];
  for (let start = 0; ; start += 1000) {
    const { data, error } = await supabase
      .from("orders")
      .select("*, order_items(*)")
      .eq("status", "completed")
      .gte("completed_at", from.toISOString())
      .lt("completed_at", to.toISOString())
      .order("completed_at", { ascending: false })
      .order("id")
      .range(start, start + 999);
    if (error) throw error;
    all.push(...(data as Order[]));
    if (data.length < 1000) return all;
  }
}

/** Adds up rows that share a name, biggest first. */
function group(rows: { key: string; qty: number; amount: number }[]) {
  const map = new Map<string, { key: string; qty: number; amount: number }>();
  for (const r of rows) {
    const g = map.get(r.key) ?? { key: r.key, qty: 0, amount: 0 };
    map.set(r.key, { key: r.key, qty: g.qty + r.qty, amount: g.amount + r.amount });
  }
  return [...map.values()];
}

export function SalesPanel({ supabase, active }: { supabase: SupabaseClient | null; active: boolean }) {
  const [period, setPeriod] = useState<Period>("month");
  const [sales, setSales] = useState<Order[] | null>(null);
  const [demo, setDemo] = useState<Order[]>(makeDemoOrders);
  const [error, setError] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [saved, setSaved] = useState(false);
  const [version, setVersion] = useState(0); // goes up to reload the list

  useEffect(() => {
    if (!active) return;
    const [from, to] = range(period);
    if (!supabase) {
      setSales(demo.filter((o) => o.status === "completed" && saleDate(o) >= from && saleDate(o) < to));
      return;
    }
    let live = true;
    setSales(null);
    setError(null);
    fetchSales(supabase, from, to)
      .then((s) => live && setSales(s))
      .catch((e) => {
        if (!live) return;
        setSales([]);
        // 42703 = the completed_at column doesn't exist yet
        setError(e?.code === "42703" ? NOT_INSTALLED : "Couldn't load your sales. Check your internet and try again.");
      });
    return () => {
      live = false;
    };
  }, [supabase, active, period, demo, version]);

  const list = sales ?? [];
  const amount = (o: Order) => Number(o.subtotal);
  const items = list.flatMap((o) => o.order_items ?? []);
  const byProduct = group(
    items.map((i) => ({ key: i.product_name, qty: i.quantity, amount: Number(i.line_total) })),
  ).sort((a, b) => b.qty - a.qty);
  const byPayment = (m: PaymentMethod) =>
    list.filter((o) => o.payment_method === m).reduce((n, o) => n + amount(o), 0);
  const byTime = group(
    list.map((o) => ({
      key: saleDate(o).toLocaleDateString(
        "en-PH",
        period === "year" ? { month: "long" } : { weekday: "short", month: "short", day: "numeric" },
      ),
      qty: 1,
      amount: amount(o),
    })),
  );

  return (
    <div>
      {adding ? (
        <RecordSale
          supabase={supabase}
          onCancel={() => setAdding(false)}
          onSaved={(demoSale) => {
            if (demoSale) setDemo((d) => [demoSale, ...d]);
            setVersion((v) => v + 1);
            setAdding(false);
            setSaved(true);
            setTimeout(() => setSaved(false), 4000);
          }}
        />
      ) : (
        <>
          <button
            onClick={() => setAdding(true)}
            className="flex h-14 w-full items-center justify-center gap-2 rounded-full bg-leaf-500 text-lg font-semibold hover:bg-leaf-400"
          >
            <Plus className="size-6" /> Record a sale
          </button>
          <p className="mt-3 text-forest-900/70">
            Sold something in person or on Messenger? Record it here. Website orders are added by
            themselves once you tap <b>Done and paid</b>.
          </p>
        </>
      )}
      {saved && <p role="status" className="mt-4 rounded-2xl bg-leaf-100 p-4 font-semibold">Sale saved!</p>}

      <div className="mt-6 flex flex-wrap gap-2">
        {PERIODS.map(([key, label]) => (
          <button
            key={key}
            onClick={() => setPeriod(key)}
            aria-pressed={period === key}
            className={cn("h-12 rounded-full px-4 font-semibold", period === key ? "bg-leaf-500" : "bg-cream-100 hover:bg-cream-200")}
          >
            {label}
          </button>
        ))}
      </div>

      {error ? (
        <p role="alert" className="mt-5 rounded-2xl bg-red-50 p-4 font-medium text-red-700">{error}</p>
      ) : sales === null ? (
        <Loader2 className="mx-auto mt-16 size-8 animate-spin text-leaf-600" />
      ) : (
        <>
          <div className="mt-5 rounded-3xl bg-leaf-100 p-6">
            <div className="text-lg">Total sales</div>
            <div className="mt-1 font-display text-5xl">{formatPeso(list.reduce((n, o) => n + amount(o), 0))}</div>
            <p className="mt-2 text-forest-900/75">
              {list.length} {list.length === 1 ? "sale" : "sales"} · {items.reduce((n, i) => n + i.quantity, 0)} items ·
              delivery fees not included
            </p>
            <p className="mt-3 flex flex-wrap gap-x-6 gap-y-1 border-t border-forest-900/10 pt-3">
              <span>Cash: <b>{formatPeso(byPayment("cod"))}</b></span>
              <span>GCash: <b>{formatPeso(byPayment("gcash"))}</b></span>
              <span>Maya: <b>{formatPeso(byPayment("maya"))}</b></span>
            </p>
          </div>

          {list.length > 0 && (
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Card title="Best sellers">
                {byProduct.map((p) => (
                  <Row key={p.key} label={p.key} note={`${p.qty} sold`} value={formatPeso(p.amount)} />
                ))}
              </Card>
              <Card title={period === "year" ? "Each month" : "Each day"}>
                {byTime.map((t) => (
                  <Row key={t.key} label={t.key} note={`${t.qty} ${t.qty === 1 ? "sale" : "sales"}`} value={formatPeso(t.amount)} />
                ))}
              </Card>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-3xl bg-white p-5 ring-1 ring-forest-900/10">
      <h3 className="font-display text-xl">{title}</h3>
      <ul className="mt-2 divide-y divide-forest-900/10">{children}</ul>
    </section>
  );
}

function Row({ label, note, value }: { label: string; note: string; value: string }) {
  return (
    <li className="flex items-center justify-between gap-4 py-3">
      <span>
        <span className="font-medium">{label}</span>
        <span className="block text-sm text-forest-900/70">{note}</span>
      </span>
      <span className="shrink-0 font-semibold">{value}</span>
    </li>
  );
}

function RecordSale({
  supabase,
  onSaved,
  onCancel,
}: {
  supabase: SupabaseClient | null;
  /** In practice mode, also passes the made-up sale. */
  onSaved: (demoSale?: Order) => void;
  onCancel: () => void;
}) {
  const [products, setProducts] = useState<Product[] | null>(null);
  const [qty, setQty] = useState<Record<string, number>>({});
  const [payment, setPayment] = useState<PaymentMethod>("cod");
  const [customer, setCustomer] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!supabase) return setProducts(DEMO_PRODUCTS);
    const { data, error } = await supabase.from("products").select("*").eq("is_active", true).order("sort_order");
    if (error) setError("Couldn't load the products. Check your internet and try again.");
    setProducts(((data as Product[]) ?? []).map((p) => ({ ...p, price: Number(p.price) })));
  }, [supabase]);

  useEffect(() => {
    load();
  }, [load]);

  const chosen = (products ?? []).filter((p) => qty[p.id]);
  const total = chosen.reduce((n, p) => n + p.price * qty[p.id], 0);
  const change = (p: Product, by: number) =>
    setQty((q) => ({ ...q, [p.id]: Math.min(p.stock ?? 999, Math.max(0, (q[p.id] ?? 0) + by)) }));

  async function save() {
    setError(null);
    if (!chosen.length) return setError("Tap + beside the products that were sold.");
    if (!supabase) {
      const now = new Date().toISOString();
      onSaved({
        ...makeDemoOrders()[3],
        id: crypto.randomUUID(),
        code: "SALE-SAMPLE",
        payment_method: payment,
        created_at: now,
        subtotal: total,
        total,
        order_items: chosen.map((p) => ({ id: p.id, product_name: p.name, unit_price: p.price, quantity: qty[p.id], line_total: p.price * qty[p.id] })),
      });
      return;
    }
    setBusy(true);
    const { error } = await supabase.rpc("record_sale", {
      p_items: chosen.map((p) => ({ id: p.id, quantity: qty[p.id] })),
      p_payment: payment,
      p_customer: customer,
    });
    setBusy(false);
    if (error) {
      setError(
        error.code === "23514"
          ? "There isn't enough stock for this sale. Fix the count in the Stock tab first."
          : error.code === "PGRST202"
            ? NOT_INSTALLED
            : "The sale wasn't saved. Check your internet and try again.",
      );
      return;
    }
    onSaved();
  }

  return (
    <div className="rounded-3xl bg-white p-5 ring-2 ring-leaf-500">
      <h2 className="font-display text-2xl">Record a sale</h2>
      <p className="mt-1 text-forest-900/70">What was sold?</p>
      {products === null ? (
        <Loader2 className="mx-auto my-8 size-8 animate-spin text-leaf-600" />
      ) : (
        <ul className="mt-2 divide-y divide-forest-900/10">
          {products.map((p) => {
            const n = qty[p.id] ?? 0;
            return (
              <li key={p.id} className="flex items-center justify-between gap-3 py-3">
                <span className="min-w-0">
                  <span className="font-medium">{p.name}</span>
                  <span className="block text-sm text-forest-900/70">
                    {formatPeso(p.price)}
                    {p.stock != null && ` · ${p.stock} left`}
                  </span>
                </span>
                <span className="flex shrink-0 items-center gap-1">
                  <button aria-label={`One less ${p.name}`} disabled={n === 0} onClick={() => change(p, -1)} className="grid size-12 place-items-center rounded-full bg-cream-100 disabled:opacity-35">
                    <Minus className="size-5" />
                  </button>
                  <span className="w-8 text-center text-xl font-semibold tabular-nums">{n}</span>
                  <button aria-label={`One more ${p.name}`} disabled={p.stock != null && n >= p.stock} onClick={() => change(p, 1)} className="grid size-12 place-items-center rounded-full bg-leaf-100 disabled:opacity-35">
                    <Plus className="size-5" />
                  </button>
                </span>
              </li>
            );
          })}
        </ul>
      )}

      <p className="mt-4 font-medium">How did they pay?</p>
      <div className="mt-1 grid grid-cols-3 gap-2">
        {(Object.entries(PAYMENT_LABELS) as [PaymentMethod, string][]).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setPayment(key)}
            aria-pressed={payment === key}
            className={cn("h-13 rounded-full font-semibold", payment === key ? "bg-leaf-500" : "bg-cream-100 hover:bg-cream-200")}
          >
            {label}
          </button>
        ))}
      </div>

      <label className="mt-4 block font-medium">
        Customer&apos;s name (optional)
        <input
          value={customer}
          onChange={(e) => setCustomer(e.target.value)}
          maxLength={80}
          className="mt-1 h-14 w-full rounded-2xl bg-cream-100 px-4 text-lg outline-none focus:ring-2 focus:ring-leaf-600"
        />
      </label>

      <p className="mt-4 flex justify-between text-2xl font-semibold">
        <span>Total</span>
        <span>{formatPeso(total)}</span>
      </p>
      {error && <p role="alert" className="mt-3 rounded-2xl bg-red-50 p-4 font-medium text-red-700">{error}</p>}
      <div className="mt-4 flex gap-2">
        <button onClick={onCancel} className="h-14 flex-1 rounded-full font-semibold ring-1 ring-forest-900/20 hover:bg-cream-100">
          Cancel
        </button>
        <button onClick={save} disabled={busy} className="flex h-14 flex-[2] items-center justify-center gap-2 rounded-full bg-leaf-500 text-lg font-semibold hover:bg-leaf-400 disabled:opacity-60">
          {busy ? <Loader2 className="size-5 animate-spin" /> : <Check className="size-5" />} Save sale
        </button>
      </div>
    </div>
  );
}
