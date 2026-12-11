"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { ArrowRight, Sparkles, Volume2 } from "lucide-react";
import Link from "next/link";
import { useRef } from "react";
import type { Product } from "@/lib/types";
import { EASE } from "@/lib/utils";
import { useVoice } from "@/lib/voice";
import { ProductArt } from "../product/ProductArt";

const headline = ["Daily", "green", "goodness,", "delivered", "with", "love."];

export function Hero({ hero }: { hero: Product | undefined }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, 140]);
  const rotate = useTransform(scrollYProgress, [0, 1], [0, 12]);
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0]);
  const play = useVoice((s) => s.play);

  return (
    <section ref={ref} className="grain relative overflow-hidden bg-leaf-100 pb-20 pt-32 text-forest-950 sm:pt-40">
      {/* soft glowing backdrop */}
      <div className="pointer-events-none absolute -right-40 -top-40 size-[620px] rounded-full bg-leaf-500/25 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-52 -left-40 size-[520px] rounded-full bg-gold-400/15 blur-[120px]" />

      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-6 lg:grid-cols-[1.15fr_1fr]">
        <motion.div style={{ opacity: fade }}>
          <motion.span
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE }}
            className="inline-flex items-center gap-2 rounded-full bg-white/70 px-4 py-1.5 text-sm ring-1 ring-forest-900/10 backdrop-blur"
          >
            <Sparkles className="size-4 text-leaf-700" /> Genuine Santé products · Trusted reseller
          </motion.span>

          <h1 className="mt-6 font-display text-[clamp(2.6rem,7vw,5.2rem)] font-medium leading-[1.02] tracking-tight">
            {headline.map((w, i) => (
              <span key={i} className="inline-block overflow-hidden pb-1 align-bottom">
                <motion.span
                  className={`inline-block ${w.startsWith("green") ? "italic text-leaf-700" : ""}`}
                  initial={{ y: "110%" }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.9, ease: EASE, delay: 0.15 + i * 0.07 }}
                >
                  {w}&nbsp;
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: EASE, delay: 0.7 }}
            className="mt-6 max-w-lg text-lg leading-relaxed text-forest-900/80"
          >
            New Zealand barley, coffee and everyday essentials from Santé — ordered in a few
            taps. Not sure what to pick? Tap any product and our narrator will tell you all about it.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: EASE, delay: 0.85 }}
            className="mt-9 flex flex-wrap gap-3"
          >
            <Link
              href="/shop"
              className="group inline-flex h-14 items-center gap-2 rounded-full bg-leaf-500 px-7 text-lg font-semibold text-forest-950 transition hover:bg-leaf-400 active:scale-[.98]"
            >
              Shop now <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" />
            </Link>
            {hero && (
              <button
                onClick={() => play(hero)}
                className="inline-flex h-14 items-center gap-2 rounded-full px-6 text-lg font-medium ring-1 ring-forest-900/20 transition hover:bg-white/60"
              >
                <Volume2 className="size-5" /> Hear our best-seller
              </button>
            )}
          </motion.div>
        </motion.div>

        {hero && (
          <motion.div style={{ y, rotate }} className="relative mx-auto aspect-square w-full max-w-[460px]">
            <motion.div
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 1.2, ease: EASE, delay: 0.3 }}
              className="absolute inset-[6%]"
            >
              <div className="size-full animate-spin-slow rounded-full border border-dashed border-forest-900/20" />
            </motion.div>
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 1, ease: EASE, delay: 0.2 }}
              className="absolute inset-[16%] rounded-full bg-gradient-to-br from-leaf-400/40 to-leaf-600/10 blur-sm"
            />
            <motion.div
              initial={{ y: 60, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 1.1, ease: EASE, delay: 0.45 }}
              className="absolute inset-0"
            >
              <button
                onClick={() => play(hero)}
                aria-label={`Hear about ${hero.name}`}
                className="size-full animate-float cursor-pointer"
              >
                <ProductArt product={hero} priority sizes="(max-width: 1024px) 80vw, 460px" />
              </button>
            </motion.div>
            {["Chlorophyll", "Vitamins", "Minerals"].map((t, i) => (
              <motion.span
                key={t}
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, ease: EASE, delay: 1 + i * 0.15 }}
                className="absolute rounded-full bg-cream-50 px-4 py-2 text-sm font-semibold text-forest-900 shadow-xl"
                style={[{ left: "-2%", top: "22%" }, { right: "-4%", top: "44%" }, { left: "8%", bottom: "10%" }][i]}
              >
                {t}
              </motion.span>
            ))}
          </motion.div>
        )}
      </div>
    </section>
  );
}
