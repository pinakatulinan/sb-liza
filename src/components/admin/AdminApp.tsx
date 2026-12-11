"use client";

import type { Session, SupabaseClient } from "@supabase/supabase-js";
import { Boxes, ExternalLink, Leaf, Loader2, LogOut, Package, ShoppingBag, TrendingUp } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { shop } from "@/lib/config";
import { getBrowserClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { OrdersPanel } from "./OrdersPanel";
import { ProductsPanel } from "./ProductsPanel";
import { SalesPanel } from "./SalesPanel";
import { StockPanel } from "./StockPanel";

export function AdminApp() {
  const supabase = getBrowserClient();
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [checkFailed, setCheckFailed] = useState(false);
  const userId = session?.user.id;

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, [supabase]);

  useEffect(() => {
    setIsAdmin(null);
    setCheckFailed(false);
    if (!supabase || !userId) return;
    let live = true;
    supabase
      .from("admins")
      .select("user_id")
      .eq("user_id", userId)
      .maybeSingle()
      .then(({ data, error }) => {
        if (!live) return;
        if (error) console.error("[admin]", error.message);
        setCheckFailed(Boolean(error));
        setIsAdmin(Boolean(data));
      });
    return () => {
      live = false;
    };
  }, [supabase, userId]);

  if (!supabase) {
    // Practice mode is only for trying the dashboard on your own computer.
    if (process.env.NODE_ENV === "development") return <Dashboard supabase={null} />;
    return (
      <Shell>
        <p className="rounded-3xl bg-cream-100 p-8 text-center">The dashboard isn&apos;t connected yet.</p>
      </Shell>
    );
  }

  if (session === undefined || (session && isAdmin === null)) {
    return (
      <Shell>
        <Loader2 className="mx-auto size-8 animate-spin text-leaf-600" />
      </Shell>
    );
  }

  if (!session) return <Login supabase={supabase} />;

  if (!isAdmin) {
    return (
      <Shell>
        <div className="rounded-3xl bg-cream-100 p-8 text-center">
          <p className="text-lg">
            {checkFailed
              ? "Couldn't reach the shop's database. Check your internet and reload the page."
              : "This account can't manage the shop. It needs to be added as an admin first."}
          </p>
          <button onClick={() => supabase.auth.signOut()} className="mt-6 h-13 rounded-full bg-leaf-500 px-8 font-semibold">
            Sign out
          </button>
        </div>
      </Shell>
    );
  }

  return <Dashboard supabase={supabase} />;
}

const TABS = [
  ["orders", "Orders", ShoppingBag],
  ["stock", "Stock", Boxes],
  ["sales", "Sales", TrendingUp],
  ["products", "Products", Package],
] as const;
type Tab = (typeof TABS)[number][0];

function Dashboard({ supabase }: { supabase: SupabaseClient | null }) {
  const [tab, setTab] = useState<Tab>("orders");

  return (
    <div className="min-h-screen bg-cream-50 pb-28 sm:pb-12">
      <header className="sticky top-0 z-30 border-b border-forest-900/10 bg-cream-50/95 backdrop-blur">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex min-w-0 items-center gap-2">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-leaf-500">
              <Leaf className="size-5" />
            </span>
            <span className="truncate font-display text-lg font-semibold">{shop.name}</span>
          </div>
          <div className="flex shrink-0 gap-1">
            <Link href="/" target="_blank" className="flex h-11 items-center gap-2 rounded-full px-3 font-medium hover:bg-cream-100">
              <ExternalLink className="size-5" />
              <span className="sr-only sm:not-sr-only">View shop</span>
            </Link>
            {supabase && (
              <button onClick={() => supabase.auth.signOut()} className="flex h-11 items-center gap-2 rounded-full px-3 font-medium hover:bg-cream-100">
                <LogOut className="size-5" />
                <span className="sr-only sm:not-sr-only">Sign out</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {!supabase && (
        <p className="bg-gold-400/30 px-4 py-3 text-center font-medium">
          Practice mode: these are sample orders, and nothing you change here is saved.
        </p>
      )}

      {/* Bottom bar on phones, top tabs on bigger screens. */}
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-forest-900/10 bg-white sm:static sm:mx-auto sm:max-w-4xl sm:border-0 sm:bg-transparent sm:px-4 sm:pt-6">
        <div className="flex gap-1 p-2 sm:gap-2 sm:rounded-3xl sm:bg-cream-100">
          {TABS.map(([key, label, Icon]) => (
            <button
              key={key}
              onClick={() => {
                setTab(key);
                window.scrollTo(0, 0);
              }}
              aria-current={tab === key ? "page" : undefined}
              className={cn(
                "flex h-14 flex-1 flex-col items-center justify-center gap-0.5 rounded-2xl text-sm font-semibold transition-colors sm:flex-row sm:gap-2 sm:text-lg",
                tab === key ? "bg-leaf-500" : "hover:bg-cream-200",
              )}
            >
              <Icon className="size-5" /> {label}
            </button>
          ))}
        </div>
      </nav>

      {/* All stay mounted so new-order alerts and half-typed edits aren't lost. */}
      <div className="mx-auto max-w-4xl px-4 pt-6">
        <div hidden={tab !== "orders"}>
          <OrdersPanel
            supabase={supabase}
            onShowOrders={() => setTab("orders")}
          />
        </div>
        <div hidden={tab !== "stock"}>
          <StockPanel supabase={supabase} active={tab === "stock"} />
        </div>
        <div hidden={tab !== "sales"}>
          <SalesPanel supabase={supabase} active={tab === "sales"} />
        </div>
        <div hidden={tab !== "products"}>
          <ProductsPanel supabase={supabase} />
        </div>
      </div>
    </div>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto grid min-h-screen max-w-md place-items-center px-6">{children}</div>;
}

function Login({ supabase }: { supabase: SupabaseClient }) {
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const f = new FormData(e.currentTarget);
    const { error } = await supabase.auth.signInWithPassword({
      email: String(f.get("email")).trim(),
      password: String(f.get("password")),
    });
    if (error) {
      setError(
        /invalid login/i.test(error.message)
          ? "Wrong email or password. Please try again."
          : "Couldn't sign in. Check your internet and try again.",
      );
    }
    setBusy(false);
  }

  const field = "mt-1 h-14 w-full rounded-2xl bg-white px-4 text-lg outline-none ring-1 ring-forest-900/15 focus:ring-2 focus:ring-leaf-600";

  return (
    <Shell>
      <form onSubmit={onSubmit} className="w-full rounded-[32px] bg-cream-100 p-8">
        <h1 className="font-display text-3xl">{shop.name}</h1>
        <p className="mt-1 text-forest-900/70">Sign in to manage your orders and products.</p>
        <label className="mt-6 block font-medium">
          Email
          <input name="email" type="email" required autoComplete="email" className={field} />
        </label>
        <label className="mt-4 block font-medium">
          Password
          <input name="password" type={show ? "text" : "password"} required autoComplete="current-password" className={field} />
        </label>
        <label className="mt-3 flex items-center gap-3">
          <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} className="size-5 accent-leaf-600" />
          Show password
        </label>
        {error && <p role="alert" className="mt-3 font-medium text-red-700">{error}</p>}
        <button disabled={busy} className="mt-5 flex h-14 w-full items-center justify-center gap-2 rounded-full bg-leaf-500 text-lg font-semibold disabled:opacity-60">
          {busy && <Loader2 className="size-5 animate-spin" />} Sign in
        </button>
      </form>
    </Shell>
  );
}
