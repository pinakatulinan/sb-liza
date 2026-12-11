"use client";

import { motion } from "motion/react";
import { ArrowLeft, Check } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";
import { CATEGORY_LABELS, type Product } from "@/lib/types";
import { EASE, formatPeso } from "@/lib/utils";
import { useVoice } from "@/lib/voice";
import { Captions } from "../voice/Captions";
import { VoiceButton } from "../voice/VoiceButton";
import { AddToCart } from "./AddToCart";
import { ProductGrid } from "./ProductGrid";
import { ProductSlides } from "./ProductSlides";

export function ProductDetail({ product, related }: { product: Product; related: Product[] }) {
  const stop = useVoice((s) => s.stop);
  useEffect(() => () => stop(), [stop]);

  return (
    <div className="mx-auto max-w-6xl px-6 pb-12 pt-28 sm:pt-36">
      <Link href="/shop" className="inline-flex items-center gap-2 text-sm font-medium text-forest-800 hover:text-forest-950">
        <ArrowLeft className="size-4" /> Back to shop
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-2 lg:gap-16">
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, ease: EASE }}
          className="lg:sticky lg:top-28 lg:self-start"
        >
          <ProductSlides
            key={product.slug}
            product={product}
            priority
            thumbs
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="relative aspect-square overflow-hidden rounded-[36px]"
            style={{ background: `radial-gradient(circle at 50% 55%, ${product.accent}45, var(--color-cream-100) 72%)` }}
          />
        </motion.div>

        <motion.div
          initial="hidden"
          animate="show"
          variants={{ show: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } } }}
          className="flex flex-col gap-7"
        >
          <Fade>
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-leaf-700">
              {CATEGORY_LABELS[product.category]}
            </span>
            <h1 className="mt-3 font-display text-[clamp(2.2rem,5vw,3.6rem)] leading-[1.05]">{product.name}</h1>
            <div className="mt-4 flex items-baseline gap-3">
              <span className="text-3xl font-semibold">{formatPeso(product.price)}</span>
              {product.size && <span className="text-lg text-forest-900/60">{product.size}</span>}
            </div>
          </Fade>

          <Fade>
            <p className="text-lg leading-relaxed text-forest-900/80">{product.description}</p>
          </Fade>

          <Fade className="rounded-[28px] bg-leaf-100/70 p-6">
            <VoiceButton product={product} size="lg" />
            <Captions slug={product.slug} text={product.voice_script} className="mt-5 text-lg" />
          </Fade>

          <Fade>
            <h2 className="font-display text-2xl">What you&apos;ll love</h2>
            <ul className="mt-4 space-y-3">
              {product.benefits.map((b) => (
                <li key={b} className="flex gap-3 text-lg">
                  <span className="mt-1 grid size-6 shrink-0 place-items-center rounded-full bg-leaf-500 text-forest-950">
                    <Check className="size-3.5" strokeWidth={3} />
                  </span>
                  {b}
                </li>
              ))}
            </ul>
          </Fade>

          <Fade>
            <AddToCart product={product} />
          </Fade>
        </motion.div>
      </div>

      {related.length > 0 && (
        <section className="mt-28">
          <h2 className="font-display text-3xl">You may also like</h2>
          <div className="mt-8">
            <ProductGrid products={related} />
          </div>
        </section>
      )}
    </div>
  );
}

function Fade({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div
      className={className}
      variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } } }}
    >
      {children}
    </motion.div>
  );
}
