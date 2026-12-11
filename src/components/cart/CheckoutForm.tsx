"use client";

import { AnimatePresence, motion } from "motion/react";
import { Banknote, Loader2, Smartphone, Store, Truck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { cartSubtotal, useCart, useHydrated } from "@/lib/cart";
import { shop } from "@/lib/config";
import { shippingFor } from "@/lib/pricing";
import type { DeliveryMethod, PaymentMethod } from "@/lib/types";
import { cn, EASE, formatPeso } from "@/lib/utils";
import { ProductArt } from "../product/ProductArt";

export function CheckoutForm() {
  const hydrated = useHydrated();
  const router = useRouter();
  const { items, clear } = useCart();
  const [delivery, setDelivery] = useState<DeliveryMethod>("delivery");
  const [payment, setPayment] = useState<PaymentMethod>("cod");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const subtotal = cartSubtotal(items);
  const shipping = shippingFor(subtotal, delivery);
  const total = subtotal + shipping;

  if (!hydrated) return <div className="mt-10 h-96 animate-pulse rounded-[32px] bg-cream-100" />;

  if (items.length === 0) {
    return (
      <div className="mt-12 rounded-[32px] bg-cream-100 p-12 text-center">
        <p className="text-lg">Your cart is empty.</p>
        <Link href="/shop" className="mt-6 inline-flex h-12 items-center rounded-full bg-leaf-500 px-6 font-semibold text-forest-950">
          Browse products
        </Link>
      </div>
    );
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const f = new FormData(e.currentTarget);
    const body = {
      customer: {
        name: String(f.get("name") ?? ""),
        phone: String(f.get("phone") ?? ""),
        email: String(f.get("email") ?? ""),
        address: String(f.get("address") ?? ""),
        city: String(f.get("city") ?? ""),
        notes: String(f.get("notes") ?? ""),
      },
      delivery_method: delivery,
      payment_method: payment,
      items: items.map((i) => ({ slug: i.slug, quantity: i.quantity })),
    };
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong");
      clear();
      router.push(`/order/${data.code}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="mt-10 grid gap-10 lg:grid-cols-[1.4fr_1fr]">
      <div className="space-y-8">
        <Section title="Your details">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field name="name" label="Full name" autoComplete="name" required />
            <Field name="phone" label="Mobile number" placeholder="09171234567" autoComplete="tel" inputMode="tel" required />
            <Field name="email" label="Email (optional)" type="email" autoComplete="email" className="sm:col-span-2" />
          </div>
        </Section>

        <Section title="How do you want to get it?">
          <div className="grid gap-3 sm:grid-cols-2">
            <Choice active={delivery === "delivery"} onClick={() => setDelivery("delivery")} icon={Truck} title="Deliver to me" sub={shop.freeShippingMin ? `Free from ${formatPeso(shop.freeShippingMin)}` : formatPeso(shop.shippingFee)} />
            <Choice active={delivery === "pickup"} onClick={() => setDelivery("pickup")} icon={Store} title="I'll pick it up" sub="Free · we'll message the location" />
          </div>
          <AnimatePresence initial={false}>
            {delivery === "delivery" && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.4, ease: EASE }}
                className="overflow-hidden"
              >
                <div className="grid gap-4 pt-4 sm:grid-cols-2">
                  <Field name="address" label="House no., street, barangay" autoComplete="street-address" required className="sm:col-span-2" />
                  <Field name="city" label="City / municipality" autoComplete="address-level2" />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </Section>

        <Section title="Payment">
          <div className="grid gap-3 sm:grid-cols-2">
            <Choice active={payment === "cod"} onClick={() => setPayment("cod")} icon={Banknote} title="Cash" sub={delivery === "pickup" ? "Pay on pickup" : "Cash on delivery"} />
            <Choice active={payment === "gcash"} onClick={() => setPayment("gcash")} icon={Smartphone} title="GCash" sub="Send after we confirm" />
            <Choice active={payment === "maya"} onClick={() => setPayment("maya")} icon={Smartphone} title="Maya" sub="Send after we confirm" />
          </div>
        </Section>

        <Section title="Notes (optional)">
          <textarea
            name="notes"
            rows={3}
            maxLength={500}
            placeholder="Landmarks, preferred delivery time, anything we should know"
            className="w-full rounded-3xl bg-white p-4 outline-none ring-1 ring-forest-900/10 focus:ring-2 focus:ring-leaf-500"
          />
        </Section>
      </div>

      <aside className="h-fit rounded-[32px] bg-cream-100 p-6 lg:sticky lg:top-28">
        <h2 className="font-display text-2xl">Order summary</h2>
        <ul className="mt-5 space-y-3">
          {items.map((i) => (
            <li key={i.slug} className="flex items-center gap-3">
              <div className="relative size-14 shrink-0 rounded-xl bg-white">
                <ProductArt product={{ name: i.name, category: "barley", accent: i.accent, image_url: i.image_url, size: i.size }} sizes="56px" />
                <span className="absolute -right-1.5 -top-1.5 grid size-5 place-items-center rounded-full bg-leaf-500 text-[10px] font-bold text-forest-950">{i.quantity}</span>
              </div>
              <span className="flex-1 text-sm leading-snug">{i.name}</span>
              <span className="text-sm font-semibold">{formatPeso(i.price * i.quantity)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-6 space-y-2 border-t border-forest-900/10 pt-4">
          <Row label="Subtotal" value={formatPeso(subtotal)} />
          <Row label="Delivery" value={shipping === 0 ? "Free" : formatPeso(shipping)} />
          <Row label="Total" value={formatPeso(total)} strong />
        </dl>

        <AnimatePresence>
          {error && (
            <motion.p initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-4 rounded-2xl bg-red-50 p-3 text-sm text-red-700" role="alert">
              {error}
            </motion.p>
          )}
        </AnimatePresence>

        <button
          type="submit"
          disabled={submitting}
          className="mt-6 flex h-14 w-full items-center justify-center gap-2 rounded-full bg-leaf-500 text-lg font-semibold text-forest-950 transition hover:bg-leaf-400 active:scale-[.98] disabled:opacity-60"
        >
          {submitting && <Loader2 className="size-5 animate-spin" />}
          {submitting ? "Placing order…" : `Place order · ${formatPeso(total)}`}
        </button>
        <p className="mt-3 text-center text-xs text-forest-900/60">You won&apos;t be charged online. We&apos;ll contact you to confirm.</p>
      </aside>
    </form>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-4 font-display text-2xl">{title}</legend>
      {children}
    </fieldset>
  );
}

function Field({ label, className, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className={cn("block", className)}>
      <span className="mb-1.5 block text-sm font-medium">{label}</span>
      <input
        {...props}
        className="h-13 w-full rounded-2xl bg-white px-4 text-base outline-none ring-1 ring-forest-900/10 transition focus:ring-2 focus:ring-leaf-500"
      />
    </label>
  );
}

function Choice({
  active,
  onClick,
  icon: Icon,
  title,
  sub,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  sub: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "flex items-center gap-4 rounded-3xl p-4 text-left ring-1 transition-all duration-300",
        active ? "bg-leaf-100 text-forest-950 ring-2 ring-leaf-600" : "bg-white ring-forest-900/10 hover:ring-forest-900/30",
      )}
    >
      <span className={cn("grid size-12 shrink-0 place-items-center rounded-2xl transition-colors", active ? "bg-leaf-500 text-forest-950" : "bg-cream-100")}>
        <Icon className="size-6" />
      </span>
      <span>
        <span className="block font-semibold">{title}</span>
        <span className={cn("block text-sm", active ? "text-forest-900/75" : "text-forest-900/60")}>{sub}</span>
      </span>
    </button>
  );
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={cn("flex justify-between", strong && "pt-2 text-lg font-semibold")}>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}
