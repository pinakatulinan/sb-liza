import { CreditCard, Headphones, ShoppingCart, Truck } from "lucide-react";
import { Reveal } from "../ui/Reveal";

const steps = [
  { icon: Headphones, title: "Tap & listen", body: "Tap any product and our narrator explains what it is and how to use it." },
  { icon: ShoppingCart, title: "Add to cart", body: "Choose how many you want. Change it anytime before checkout." },
  { icon: CreditCard, title: "Pay your way", body: "Cash on delivery, GCash or Maya. No card needed." },
  { icon: Truck, title: "We deliver", body: "We'll message you to confirm, then bring it to your door or prepare it for pickup." },
];

export function HowToOrder() {
  return (
    <section id="how-to-order" className="scroll-mt-24 bg-cream-100 py-24">
      <div className="mx-auto max-w-6xl px-6">
        <Reveal className="text-center">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-leaf-700">How to order</span>
          <h2 className="mt-3 font-display text-[clamp(2rem,4.5vw,3.4rem)] leading-tight">Simple for everyone.</h2>
        </Reveal>
        <div role="list" className="relative mt-14 grid gap-10 md:grid-cols-4 md:gap-6">
          <div className="absolute left-0 right-0 top-8 hidden h-px bg-leaf-500/15 md:block" />
          {steps.map((s, i) => (
            <Reveal key={s.title} delay={i * 0.12}>
              <div role="listitem" className="relative text-center">
                <span className="relative mx-auto grid size-16 place-items-center rounded-full bg-leaf-500 text-forest-950 ring-8 ring-cream-100">
                  <s.icon className="size-7" />
                  <span className="absolute -right-1 -top-1 grid size-6 place-items-center rounded-full bg-gold-400 text-xs font-bold text-forest-950">
                    {i + 1}
                  </span>
                </span>
                <h3 className="mt-5 font-display text-xl">{s.title}</h3>
                <p className="mx-auto mt-2 max-w-60 leading-relaxed text-forest-900/70">{s.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
