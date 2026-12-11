"use client";

import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Check, X } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";
import { CATEGORY_LABELS, type Product } from "@/lib/types";
import { EASE, formatPeso } from "@/lib/utils";
import { useVoice } from "@/lib/voice";
import { Captions } from "../voice/Captions";
import { VoiceButton } from "../voice/VoiceButton";
import { AddToCart } from "./AddToCart";
import { ProductSlides } from "./ProductSlides";

export function QuickView({ product, onClose }: { product: Product | null; onClose: () => void }) {
  const stop = useVoice((s) => s.stop);

  useEffect(() => {
    if (!product) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product]);

  const close = () => {
    stop();
    onClose();
  };

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="absolute inset-0 bg-forest-950/30 backdrop-blur-sm"
            onClick={close}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={product.name}
            data-lenis-prevent
            initial={{ y: 60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 60, opacity: 0 }}
            transition={{ duration: 0.5, ease: EASE }}
            className="relative grid max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-t-[32px] bg-cream-50 shadow-2xl sm:rounded-[32px] md:grid-cols-2"
          >
            <button
              onClick={close}
              aria-label="Close"
              className="absolute right-4 top-4 z-10 grid size-11 place-items-center rounded-full bg-cream-50/90 ring-1 ring-forest-900/10 backdrop-blur transition hover:rotate-90"
            >
              <X className="size-5" />
            </button>

            <motion.div
              layoutId={`art-${product.slug}`}
              className="relative aspect-square md:aspect-auto md:min-h-[520px]"
              style={{ background: `radial-gradient(circle at 50% 55%, ${product.accent}40, var(--color-cream-100) 70%)` }}
            >
              <motion.div
                className="absolute inset-0"
                initial={{ scale: 0.9, rotate: -4 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ duration: 0.8, ease: EASE }}
              >
                <ProductSlides key={product.slug} product={product} sizes="(max-width: 768px) 100vw, 50vw" />
              </motion.div>
            </motion.div>

            <div className="flex flex-col gap-5 p-6 sm:p-8">
              <motion.div
                initial="hidden"
                animate="show"
                variants={{ show: { transition: { staggerChildren: 0.07, delayChildren: 0.15 } } }}
                className="flex flex-col gap-5"
              >
                <Item>
                  <span className="text-xs font-semibold uppercase tracking-[0.2em] text-leaf-700">
                    {CATEGORY_LABELS[product.category]}
                  </span>
                  <h2 className="mt-2 font-display text-3xl leading-tight">{product.name}</h2>
                  <div className="mt-2 flex items-baseline gap-3">
                    <span className="text-2xl font-semibold">{formatPeso(product.price)}</span>
                    {product.size && <span className="text-forest-900/60">{product.size}</span>}
                  </div>
                </Item>

                <Item className="rounded-3xl bg-leaf-100/70 p-4">
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <span className="text-sm font-semibold">Listen to this product</span>
                    <VoiceButton product={product} size="sm" />
                  </div>
                  <Captions slug={product.slug} text={product.voice_script} className="text-[15px]" />
                </Item>

                <Item>
                  <ul className="space-y-2.5">
                    {product.benefits.map((b) => (
                      <li key={b} className="flex gap-3">
                        <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-leaf-500 text-forest-950">
                          <Check className="size-3" strokeWidth={3} />
                        </span>
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </Item>

                <Item className="mt-auto space-y-3">
                  <AddToCart product={product} />
                  <Link
                    href={`/products/${product.slug}`}
                    onClick={() => stop()}
                    className="inline-flex items-center gap-1 text-sm font-medium text-forest-800 underline-offset-4 hover:underline"
                  >
                    View full details <ArrowUpRight className="size-4" />
                  </Link>
                </Item>
              </motion.div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Item({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div
      className={className}
      variants={{ hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } } }}
    >
      {children}
    </motion.div>
  );
}
