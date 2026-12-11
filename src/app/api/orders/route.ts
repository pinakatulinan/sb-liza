import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { shippingFor } from "@/lib/pricing";
import { getAdminClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

const OrderSchema = z
  .object({
    customer: z.object({
      name: z.string().trim().min(2, "Please enter your name").max(80),
      phone: z
        .string()
        .trim()
        .transform((v) => v.replace(/[\s-]/g, ""))
        .pipe(z.string().regex(/^(09|\+639)\d{9}$/, "Use a PH mobile number, e.g. 09171234567")),
      email: z.string().trim().max(120).email("Invalid email").optional().or(z.literal("")),
      address: z.string().trim().max(300).default(""),
      city: z.string().trim().max(80).default(""),
      notes: z.string().trim().max(500).default(""),
    }),
    delivery_method: z.enum(["delivery", "pickup"]),
    payment_method: z.enum(["cod", "gcash", "maya"]),
    items: z
      .array(z.object({ slug: z.string().max(120), quantity: z.number().int().min(1).max(50) }))
      .min(1, "Your cart is empty")
      .max(30),
  })
  .refine((d) => d.delivery_method === "pickup" || d.customer.address.length >= 5, {
    message: "Please enter your delivery address",
    path: ["customer", "address"],
  });

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
function orderCode() {
  const bytes = randomBytes(8);
  return "SB-" + Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join("");
}

export async function POST(req: Request) {
  const db = getAdminClient();
  if (!db) {
    return NextResponse.json(
      { error: "Online ordering isn't connected yet. Please message us to order." },
      { status: 503 },
    );
  }

  const parsed = OrderSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return NextResponse.json({ error: first?.message ?? "Invalid order" }, { status: 400 });
  }
  const order = parsed.data;

  // Never trust prices from the browser — look them up again.
  const slugs = [...new Set(order.items.map((i) => i.slug))];
  const { data: products, error: pErr } = await db
    .from("products")
    // "*" so ordering still works if the stock column (inventory.sql) isn't there yet
    .select("*")
    .in("slug", slugs);
  if (pErr) return NextResponse.json({ error: "Could not load products" }, { status: 500 });

  const bySlug = new Map((products ?? []).map((p) => [p.slug as string, p]));
  const lines = [];
  for (const item of order.items) {
    const p = bySlug.get(item.slug);
    if (!p || !p.is_active) {
      return NextResponse.json(
        { error: "An item in your cart is no longer available. Please review your cart." },
        { status: 409 },
      );
    }
    if (typeof p.stock === "number" && p.stock < item.quantity) {
      return NextResponse.json(
        {
          error:
            p.stock === 0
              ? `Sorry, ${p.name} is sold out. Please remove it from your cart.`
              : `Sorry, only ${p.stock} left of ${p.name}. Please change the quantity in your cart.`,
        },
        { status: 409 },
      );
    }
    const unit = Number(p.price);
    lines.push({
      product_id: p.id as string,
      product_name: p.name as string,
      unit_price: unit,
      quantity: item.quantity,
      line_total: unit * item.quantity,
    });
  }

  const subtotal = lines.reduce((n, l) => n + l.line_total, 0);
  const shipping_fee = shippingFor(subtotal, order.delivery_method);
  const code = orderCode();

  const { data: created, error: oErr } = await db
    .from("orders")
    .insert({
      code,
      customer_name: order.customer.name,
      phone: order.customer.phone,
      email: order.customer.email || null,
      address: order.delivery_method === "delivery" ? order.customer.address : null,
      city: order.customer.city || null,
      notes: order.customer.notes || null,
      delivery_method: order.delivery_method,
      payment_method: order.payment_method,
      subtotal,
      shipping_fee,
      total: subtotal + shipping_fee,
    })
    .select("id")
    .single();
  if (oErr || !created) {
    // 23514: the database doesn't accept this payment method yet (supabase/inventory.sql not run).
    if (oErr?.code === "23514") {
      return NextResponse.json(
        { error: "Sorry, that payment option isn't ready yet. Please choose another one." },
        { status: 409 },
      );
    }
    console.error("[orders]", oErr?.message);
    return NextResponse.json({ error: "Could not place order. Please try again." }, { status: 500 });
  }

  const { error: iErr } = await db
    .from("order_items")
    .insert(lines.map((l) => ({ ...l, order_id: created.id })));
  if (iErr) {
    await db.from("orders").delete().eq("id", created.id);
    // 23514: the database's "stock >= 0" rule, when someone else just bought the last one.
    if (iErr.code === "23514") {
      return NextResponse.json(
        { error: "Sorry, an item in your cart just sold out. Please check your cart and try again." },
        { status: 409 },
      );
    }
    console.error("[orders] items", iErr.message);
    return NextResponse.json({ error: "Could not place order. Please try again." }, { status: 500 });
  }

  return NextResponse.json({ code });
}
