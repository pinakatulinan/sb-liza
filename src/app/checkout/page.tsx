import type { Metadata } from "next";
import { CheckoutForm } from "@/components/cart/CheckoutForm";

export const metadata: Metadata = { title: "Checkout" };

export default function CheckoutPage() {
  return (
    <div className="mx-auto max-w-6xl px-6 pb-12 pt-32 sm:pt-40">
      <h1 className="font-display text-[clamp(2.4rem,6vw,4rem)] leading-tight">Checkout</h1>
      <p className="mt-2 text-lg text-forest-900/70">No account needed. We&apos;ll message you to confirm your order.</p>
      <CheckoutForm />
    </div>
  );
}
