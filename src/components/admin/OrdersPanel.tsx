"use client";

import type { SupabaseClient } from "@supabase/supabase-js";
import { BellRing, Check, ChevronDown, Loader2, MessageSquare, Phone, RefreshCw, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { PAYMENT_LABELS, type Order, OrderStatus } from "@/lib/types";
import { cn, formatPeso } from "@/lib/utils";
import { makeDemoOrders } from "./demo";
import { isManualSale, saleDate } from "./shared";

const STATUS: Record<OrderStatus, { label: string; style: string }> = {
  pending: { label: "New", style: "bg-gold-400/40" },
  confirmed: { label: "Confirmed", style: "bg-leaf-100" },
  shipped: { label: "On the way", style: "bg-sky-100 text-sky-900" },
  completed: { label: "Done", style: "bg-leaf-400/50" },
  cancelled: { label: "Cancelled", style: "bg-red-100 text-red-800" },
};

const statusLabel = (o: Order) =>
  o.status === "shipped" && o.delivery_method === "pickup" ? "Ready for pickup" : STATUS[o.status].label;

/** The one thing to do next with an order. */
function nextStep(o: Order): { status: OrderStatus; label: string } | null {
  if (o.status === "pending") return { status: "confirmed", label: "Confirm order" };
  if (o.status === "confirmed")
    return { status: "shipped", label: o.delivery_method === "pickup" ? "Ready for pickup" : "Out for delivery" };
  if (o.status === "shipped") return { status: "completed", label: "Done and paid" };
  return null;
}

const FILTERS = [
  { key: "todo", label: "To do", test: (o: Order) => o.status !== "completed" && o.status !== "cancelled" },
  { key: "done", label: "Done", test: (o: Order) => o.status === "completed" },
  { key: "cancelled", label: "Cancelled", test: (o: Order) => o.status === "cancelled" },
] as const;

function chime() {
  try {
    const ctx = new AudioContext();
    [660, 880].forEach((hz, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = ctx.currentTime + i * 0.2;
      osc.frequency.value = hz;
      gain.gain.setValueAtTime(0.15, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.5);
    });
    setTimeout(() => ctx.close(), 1500);
  } catch {
    // Sound is only a bonus.
  }
}

export function OrdersPanel({
  supabase,
  onShowOrders,
}: {
  supabase: SupabaseClient | null;
  onShowOrders: () => void;
}) {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["key"]>("todo");
  const [openId, setOpenId] = useState<string | null>(null);
  const [isNew, setIsNew] = useState(false);

  const load = useCallback(async () => {
    if (!supabase) return;
    const { data, error } = await supabase
      .from("orders")
      .select("*, order_items(*)")
      .order("created_at", { ascending: false })
      .limit(300);
    if (error) {
      setError("Couldn't load the orders. Check your internet, then tap Refresh.");
      setOrders((os) => os ?? []);
      return;
    }
    setError(null);
    setOrders(data as Order[]);
  }, [supabase]);

  useEffect(() => {
    if (!supabase) {
      setOrders(makeDemoOrders());
      return;
    }
    load();
    let timer: ReturnType<typeof setTimeout>;
    const ch = supabase
      .channel("orders-live")
      .on("postgres_changes", { event: "*", schema: "public", table: "orders" }, (e) => {
        if (e.eventType === "INSERT" && e.new.status === "pending") {
          setIsNew(true);
          chime();
        }
        // An order's items are saved just after the order itself, so wait a moment.
        clearTimeout(timer);
        timer = setTimeout(load, 1200);
      })
      .subscribe();
    return () => {
      clearTimeout(timer);
      supabase.removeChannel(ch);
    };
  }, [supabase, load]);

  async function setStatus(o: Order, status: OrderStatus) {
    setError(null);
    setOrders((os) => os?.map((x) => (x.id === o.id ? { ...x, status } : x)) ?? null);
    if (!supabase) return;
    // .select().single() makes a blocked update an error instead of a silent no-op.
    const { error } = await supabase.from("orders").update({ status }).eq("id", o.id).select("id").single();
    if (error) {
      await load();
      setError("That change wasn't saved. Please try again.");
    }
  }

  const list = orders ?? [];
  const now = new Date();
  const salesThisMonth = list
    .filter((o) => {
      const d = saleDate(o);
      return o.status === "completed" && d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    })
    .reduce((n, o) => n + Number(o.subtotal), 0);
  const shown = list.filter(FILTERS.find((f) => f.key === filter)!.test);

  return (
    <div>
      {/* In a portal so it also shows while the Products tab is open. */}
      {isNew &&
        createPortal(
          <div role="alert" className="fixed inset-x-3 top-20 z-40 mx-auto flex max-w-lg items-center gap-3 rounded-3xl bg-gold-400 p-4 text-lg font-semibold shadow-xl">
            <BellRing className="size-6 shrink-0" />
            <span className="flex-1">You have a new order!</span>
            <button
              onClick={() => {
                setIsNew(false);
                setFilter("todo");
                onShowOrders();
              }}
              className="h-11 rounded-full bg-white px-5 text-base"
            >
              See it
            </button>
          </div>,
          document.body,
        )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Stat label="New orders" value={String(list.filter((o) => o.status === "pending").length)} highlight />
        <Stat label="Orders today" value={String(list.filter((o) => !isManualSale(o) && new Date(o.created_at).toDateString() === now.toDateString()).length)} />
        <Stat label="Sales this month" value={formatPeso(salesThisMonth)} wide />
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            aria-pressed={filter === f.key}
            className={cn("h-12 rounded-full px-4 font-semibold sm:px-5", filter === f.key ? "bg-leaf-500" : "bg-cream-100 hover:bg-cream-200")}
          >
            {f.label} ({list.filter(f.test).length})
          </button>
        ))}
        {supabase && (
          <button onClick={load} className="flex h-12 items-center gap-2 rounded-full px-4 font-medium hover:bg-cream-100 sm:ml-auto">
            <RefreshCw className="size-5" /> Refresh
          </button>
        )}
      </div>

      {error && <p role="alert" className="mt-4 rounded-2xl bg-red-50 p-4 font-medium text-red-700">{error}</p>}

      {orders === null ? (
        <Loader2 className="mx-auto mt-16 size-8 animate-spin text-leaf-600" />
      ) : shown.length === 0 ? (
        <p className="mt-16 text-center text-lg text-forest-900/70">
          {filter === "todo" ? "No orders waiting. You're all caught up!" : "Nothing here yet."}
        </p>
      ) : (
        <ul className="mt-5 space-y-4">
          {shown.map((o) => (
            <OrderCard
              key={o.id}
              order={o}
              open={openId === o.id}
              onToggle={() => setOpenId(openId === o.id ? null : o.id)}
              onStatus={(s) => setStatus(o, s)}
            />
          ))}
        </ul>
      )}
    </div>
  );
}

function OrderCard({
  order: o,
  open,
  onToggle,
  onStatus,
}: {
  order: Order;
  open: boolean;
  onToggle: () => void;
  onStatus: (s: OrderStatus) => void;
}) {
  const step = nextStep(o);
  const place = [o.address, o.city].filter(Boolean).join(", ");
  const outline = "flex h-14 items-center justify-center gap-2 rounded-full px-5 font-semibold ring-1 ring-forest-900/20 hover:bg-cream-100";

  return (
    <li className="rounded-3xl bg-white p-5 ring-1 ring-forest-900/10">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-xl font-semibold">{o.customer_name}</h3>
          <p className="text-forest-900/70">
            {new Date(o.created_at).toLocaleString("en-PH", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })} · {o.code}
          </p>
        </div>
        <span className={cn("shrink-0 rounded-full px-3 py-1 text-sm font-semibold", STATUS[o.status].style)}>{statusLabel(o)}</span>
      </div>

      <ul className="mt-4 space-y-1 text-lg">
        {o.order_items?.map((i) => (
          <li key={i.id} className="flex justify-between gap-4">
            <span><b>{i.quantity} ×</b> {i.product_name}</span>
            <span className="shrink-0">{formatPeso(Number(i.line_total))}</span>
          </li>
        ))}
        {Number(o.shipping_fee) > 0 && (
          <li className="flex justify-between gap-4 text-forest-900/70">
            <span>Delivery fee</span>
            <span>{formatPeso(Number(o.shipping_fee))}</span>
          </li>
        )}
        <li className="flex justify-between gap-4 border-t border-forest-900/10 pt-2 font-semibold">
          <span>Total ({PAYMENT_LABELS[o.payment_method]})</span>
          <span>{formatPeso(Number(o.total))}</span>
        </li>
      </ul>

      <div className="mt-3 rounded-2xl bg-cream-100 p-3">
        <p>
          <b>{isManualSale(o) ? "Sale you recorded" : o.delivery_method === "pickup" ? "Customer will pick up" : "Deliver to:"}</b>
          {o.delivery_method === "delivery" && ` ${place}`}
        </p>
        {o.notes && <p className="mt-1"><b>Note:</b> {o.notes}</p>}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 sm:flex">
        {step && (
          <button
            onClick={() => onStatus(step.status)}
            className="col-span-2 flex h-14 items-center justify-center gap-2 rounded-full bg-leaf-500 px-6 text-lg font-semibold hover:bg-leaf-400 sm:flex-1"
          >
            <Check className="size-5" /> {step.label}
          </button>
        )}
        {o.phone && (
          <>
            <a href={`tel:${o.phone}`} className={outline}>
              <Phone className="size-5" /> Call
            </a>
            <a href={`sms:${o.phone}`} className={outline}>
              <MessageSquare className="size-5" /> Text
            </a>
          </>
        )}
      </div>

      <button onClick={onToggle} aria-expanded={open} className="mt-2 flex h-11 items-center gap-1 font-medium text-forest-800">
        More options <ChevronDown className={cn("size-5 transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <div className="space-y-3 border-t border-forest-900/10 pt-3">
          {o.phone && <p><b>Phone:</b> {o.phone}</p>}
          {o.email && <p><b>Email:</b> {o.email}</p>}
          <label className="block font-medium">
            Pressed the wrong button? Change the status:
            <select
              value={o.status}
              onChange={(e) => onStatus(e.target.value as OrderStatus)}
              className="mt-1 h-13 w-full rounded-2xl bg-cream-100 px-3"
            >
              {(Object.keys(STATUS) as OrderStatus[]).map((s) => (
                <option key={s} value={s}>{s === "shipped" ? "On the way / ready for pickup" : STATUS[s].label}</option>
              ))}
            </select>
          </label>
          {o.status !== "cancelled" && (o.status !== "completed" || isManualSale(o)) && (
            <button
              onClick={() => {
                if (window.confirm(isManualSale(o) ? "Remove this sale? The items go back into your stock." : `Cancel the order of ${o.customer_name}?`)) onStatus("cancelled");
              }}
              className="flex h-12 items-center gap-2 rounded-full px-5 font-semibold text-red-700 ring-1 ring-red-200 hover:bg-red-50"
            >
              <X className="size-5" /> {isManualSale(o) ? "Remove this sale" : "Cancel this order"}
            </button>
          )}
        </div>
      )}
    </li>
  );
}

function Stat({ label, value, highlight, wide }: { label: string; value: string; highlight?: boolean; wide?: boolean }) {
  return (
    <div className={cn("rounded-3xl p-5", highlight && value !== "0" ? "bg-gold-400/40" : "bg-cream-100", wide && "col-span-2 sm:col-span-1")}>
      <div className="text-forest-900/75">{label}</div>
      <div className="mt-1 font-display text-3xl">{value}</div>
    </div>
  );
}
