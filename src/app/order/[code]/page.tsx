import { CheckCircle2, MessageCircle, Facebook, Phone } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { shop } from "@/lib/config";
import { getAdminClient } from "@/lib/supabase/server";
import { PAYMENT_LABELS, type Order } from "@/lib/types";
import { formatPeso } from "@/lib/utils";

export const metadata: Metadata = { title: "Order received", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function OrderPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const db = getAdminClient();
  if (!db || !/^SB-[A-Z0-9]{8}$/.test(code)) notFound();

  const { data } = await db
    .from("orders")
    .select("*, order_items(*)")
    .eq("code", code)
    .maybeSingle();
  if (!data) notFound();
  const order = data as Order;
  const wallet = {
    cod: null,
    gcash: { number: shop.gcashNumber, name: shop.gcashName },
    maya: { number: shop.mayaNumber, name: shop.mayaName },
  }[order.payment_method];

  return (
    <div className="mx-auto max-w-2xl px-6 pb-12 pt-32 sm:pt-40">
      <div className="text-center">
        <CheckCircle2 className="mx-auto size-16 text-leaf-500" />
        <h1 className="mt-5 font-display text-4xl sm:text-5xl">Salamat, {order.customer_name.split(" ")[0]}!</h1>
        <p className="mt-3 text-lg text-forest-900/70">
          We received your order. We&apos;ll message you at <b>{order.phone}</b> to confirm.
        </p>
        <p className="mt-4 inline-block rounded-full bg-leaf-100 px-5 py-2 font-mono text-lg font-semibold tracking-wider">
          {order.code}
        </p>
        <p className="mt-2 text-sm text-forest-900/60">Keep this order number for reference.</p>
      </div>

      {wallet?.number && (
        <div className="mt-10 rounded-[28px] bg-leaf-100 p-6 text-forest-950">
          <h2 className="font-display text-2xl">Paying with {PAYMENT_LABELS[order.payment_method]}</h2>
          <p className="mt-2 text-forest-900/80">
            Send <b>{formatPeso(Number(order.total))}</b> to <b>{wallet.number}</b>
            {wallet.name && <> ({wallet.name})</>} and send us a screenshot with your order number.
          </p>
        </div>
      )}

      <div className="mt-8 rounded-[28px] bg-cream-100 p-6">
        <ul className="space-y-2">
          {order.order_items?.map((i) => (
            <li key={i.id} className="flex justify-between gap-4">
              <span>{i.quantity} × {i.product_name}</span>
              <span className="font-medium">{formatPeso(Number(i.line_total))}</span>
            </li>
          ))}
        </ul>
        <div className="mt-4 space-y-1 border-t border-forest-900/10 pt-4">
          <div className="flex justify-between"><span>Delivery</span><span>{Number(order.shipping_fee) ? formatPeso(Number(order.shipping_fee)) : "Free"}</span></div>
          <div className="flex justify-between text-lg font-semibold"><span>Total</span><span>{formatPeso(Number(order.total))}</span></div>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        {shop.messengerUrl && (
          <a href={shop.messengerUrl} target="_blank" rel="noreferrer" className="inline-flex h-12 items-center gap-2 rounded-full bg-leaf-500 px-6 font-semibold text-forest-950">
            <MessageCircle className="size-5" /> Message us
          </a>
        )}
        {shop.facebookUrl && (
          <a href={shop.facebookUrl} target="_blank" rel="noreferrer" className="inline-flex h-12 items-center gap-2 rounded-full px-6 font-semibold ring-1 ring-forest-900/15">
            <Facebook className="size-5" /> Facebook
          </a>
        )}
        {shop.phone && (
          <a href={`tel:${shop.phone}`} className="inline-flex h-12 items-center gap-2 rounded-full px-6 font-semibold ring-1 ring-forest-900/15">
            <Phone className="size-5" /> {shop.phone}
          </a>
        )}
        <Link href="/shop" className="inline-flex h-12 items-center rounded-full px-6 font-semibold ring-1 ring-forest-900/15">
          Continue shopping
        </Link>
      </div>
    </div>
  );
}
