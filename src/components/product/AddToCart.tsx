"use client";

import { AnimatePresence, motion } from "motion/react";
import { Check, Minus, Plus, ShoppingBag } from "lucide-react";
import { useState } from "react";
import { useCart } from "@/lib/cart";
import type { Product } from "@/lib/types";
import { cn } from "@/lib/utils";

export function AddToCart({ product, withQty = true, className }: { product: Product; withQty?: boolean; className?: string }) {
  const add = useCart((s) => s.add);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const max = Math.min(50, product.stock ?? 50);

  if (max === 0) {
    return <p className={cn("rounded-full bg-cream-200 px-6 py-3 text-center font-semibold", className)}>Sold out</p>;
  }

  const onAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    add(product, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  };

  return (
    <div className={cn("flex items-center gap-3", className)}>
      {withQty && (
        <div className="flex items-center rounded-full bg-cream-100 ring-1 ring-forest-900/10">
          <button aria-label="Less" onClick={() => setQty((q) => Math.max(1, q - 1))} className="grid size-11 place-items-center rounded-full hover:bg-cream-200">
            <Minus className="size-4" />
          </button>
          <span className="w-8 text-center font-semibold tabular-nums">{qty}</span>
          <button aria-label="More" onClick={() => setQty((q) => Math.min(max, q + 1))} className="grid size-11 place-items-center rounded-full hover:bg-cream-200">
            <Plus className="size-4" />
          </button>
        </div>
      )}
      <button
        onClick={onAdd}
        className={cn(
          "relative flex h-12 flex-1 items-center justify-center gap-2 overflow-hidden rounded-full px-6 font-semibold transition-colors duration-300 active:scale-[.98]",
          added ? "bg-leaf-100 text-forest-950" : "bg-leaf-500 text-forest-950 hover:bg-leaf-400",
        )}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={added ? "ok" : "add"}
            initial={{ y: 18, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -18, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="flex items-center gap-2"
          >
            {added ? <Check className="size-5" /> : <ShoppingBag className="size-5" />}
            {added ? "Added!" : "Add to cart"}
          </motion.span>
        </AnimatePresence>
      </button>
    </div>
  );
}
