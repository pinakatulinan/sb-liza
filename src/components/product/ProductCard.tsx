"use client";

import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { Plus } from "lucide-react";
import { useCart } from "@/lib/cart";
import { CATEGORY_LABELS, type Product } from "@/lib/types";
import { formatPeso } from "@/lib/utils";
import { useVoice } from "@/lib/voice";
import { Waveform } from "../voice/Waveform";
import { ProductSlides } from "./ProductSlides";

export function ProductCard({
  product,
  onOpen,
  ref,
}: {
  product: Product;
  onOpen: (p: Product) => void;
  /** React 19 ref-as-prop: lets AnimatePresence "popLayout" measure the card. */
  ref?: React.Ref<HTMLElement>;
}) {
  const add = useCart((s) => s.add);
  const soldOut = product.stock === 0;
  const speaking = useVoice((s) => s.current?.slug === product.slug && s.status === "playing");

  // Gentle 3D tilt that follows the pointer.
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const rx = useSpring(useTransform(my, [0, 1], [6, -6]), { stiffness: 200, damping: 20 });
  const ry = useSpring(useTransform(mx, [0, 1], [-6, 6]), { stiffness: 200, damping: 20 });

  return (
    <motion.article
      ref={ref}
      layout
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        mx.set((e.clientX - r.left) / r.width);
        my.set((e.clientY - r.top) / r.height);
      }}
      onPointerLeave={() => {
        mx.set(0.5);
        my.set(0.5);
      }}
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 900 }}
      className="group relative cursor-pointer"
      onClick={() => onOpen(product)}
    >
      <motion.div
        layoutId={`art-${product.slug}`}
        className="relative aspect-square overflow-hidden rounded-[28px] bg-cream-100 ring-1 ring-forest-900/5 transition-shadow duration-500 group-hover:shadow-[0_30px_60px_-30px_rgba(7,34,25,.45)]"
      >
        <div
          className="absolute inset-0 opacity-0 transition-opacity duration-700 group-hover:opacity-100"
          style={{ background: `radial-gradient(circle at 50% 60%, ${product.accent}33, transparent 65%)` }}
        />
        <div className="absolute inset-0 transition-transform duration-700 ease-[var(--ease-smooth)] group-hover:scale-[1.06]">
          <ProductSlides product={product} small sizes="(max-width: 1024px) 50vw, 25vw" />
        </div>

        <span className="absolute left-3 top-3 rounded-full bg-cream-50/90 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-forest-800 backdrop-blur">
          {CATEGORY_LABELS[product.category]}
        </span>

        {speaking ? (
          <span className="absolute right-3 top-3 flex items-center gap-1.5 rounded-full bg-leaf-500 px-3 py-1.5 text-xs font-semibold text-forest-950">
            <Waveform bars={3} /> Speaking
          </span>
        ) : soldOut ? (
          <span className="absolute right-3 top-3 rounded-full bg-red-100 px-3 py-1.5 text-xs font-semibold text-red-800">
            Sold out
          </span>
        ) : (
          <span className="absolute right-3 top-3 rounded-full bg-cream-50/90 px-3 py-1.5 text-xs font-medium text-forest-950 opacity-0 backdrop-blur transition-opacity duration-300 group-hover:opacity-100">
            Tap to listen
          </span>
        )}

        {!soldOut && <button
          aria-label={`Add ${product.name} to cart`}
          onClick={(e) => {
            e.stopPropagation();
            add(product);
          }}
          className="absolute bottom-3 right-3 grid size-12 place-items-center rounded-full bg-leaf-500 text-forest-950 shadow-lg transition-all duration-300 hover:scale-110 hover:bg-leaf-400 active:scale-90 sm:translate-y-3 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100"
        >
          <Plus className="size-5" />
        </button>}
      </motion.div>

      <div className="mt-4 px-1">
        <h3 className="font-display text-lg leading-snug">{product.name}</h3>
        <div className="mt-1 flex items-baseline justify-between gap-2">
          <span className="text-sm text-forest-900/60">{product.size}</span>
          <span className="font-semibold">{formatPeso(product.price)}</span>
        </div>
      </div>
    </motion.article>
  );
}
