import { ArrowRight, Facebook, MessageCircle, Phone } from "lucide-react";
import Link from "next/link";
import { Hero } from "@/components/home/Hero";
import { HowToOrder } from "@/components/home/HowToOrder";
import { Marquee } from "@/components/home/Marquee";
import { WhyBarley } from "@/components/home/WhyBarley";
import { ProductGrid } from "@/components/product/ProductGrid";
import { Reveal } from "@/components/ui/Reveal";
import { shop } from "@/lib/config";
import { getProducts } from "@/lib/products";

export const revalidate = 60;

export default async function HomePage() {
  const products = await getProducts();
  const featured = products.filter((p) => p.is_featured).slice(0, 8);
  const hero = featured[0] ?? products[0];

  return (
    <>
      <Hero hero={hero} />
      <Marquee />

      <section className="mx-auto max-w-6xl px-6 pt-24">
        <Reveal className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-leaf-700">Best-sellers</span>
            <h2 className="mt-3 font-display text-[clamp(2rem,4.5vw,3.4rem)] leading-tight">Family favourites</h2>
            <p className="mt-2 text-forest-900/70">Tap a product to hear what it&apos;s about.</p>
          </div>
          <Link href="/shop" className="group inline-flex items-center gap-2 font-semibold">
            See all products <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </Reveal>
        <div className="mt-12">
          <ProductGrid products={featured.length ? featured : products.slice(0, 8)} />
        </div>
      </section>

      <WhyBarley />
      <HowToOrder />

      <section className="mx-auto max-w-6xl px-6 pt-24">
        <Reveal>
          <div className="grain relative overflow-hidden rounded-[40px] bg-leaf-100 px-8 py-16 text-center text-forest-950 sm:px-16">
            <div className="pointer-events-none absolute -top-24 left-1/2 size-80 -translate-x-1/2 rounded-full bg-leaf-500/30 blur-[90px]" />
            <h2 className="relative font-display text-[clamp(2rem,4.5vw,3.2rem)] leading-tight">Questions before you order?</h2>
            <p className="relative mx-auto mt-4 max-w-lg text-forest-900/75">
              We&apos;re happy to help you choose the right product for your family.
            </p>
            <div className="relative mt-8 flex flex-wrap justify-center gap-3">
              <Link href="/shop" className="inline-flex h-14 items-center rounded-full bg-leaf-500 px-7 text-lg font-semibold text-forest-950 hover:bg-leaf-400">
                Start shopping
              </Link>
              {shop.messengerUrl && (
                <a
                  href={shop.messengerUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-14 items-center gap-2 rounded-full px-7 text-lg ring-1 ring-forest-900/20 hover:bg-white/60"
                >
                  <MessageCircle className="size-5" /> Message us
                </a>
              )}
              {shop.facebookUrl && (
                <a
                  href={shop.facebookUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-14 items-center gap-2 rounded-full px-7 text-lg ring-1 ring-forest-900/20 hover:bg-white/60"
                >
                  <Facebook className="size-5" /> Facebook
                </a>
              )}
              {shop.phone && (
                <a
                  href={`tel:${shop.phone}`}
                  className="inline-flex h-14 items-center gap-2 rounded-full px-7 text-lg ring-1 ring-forest-900/20 hover:bg-white/60"
                >
                  <Phone className="size-5" /> {shop.phone}
                </a>
              )}
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
