"use client";

import { AnimatePresence, LayoutGroup } from "motion/react";
import { useState } from "react";
import type { Product } from "@/lib/types";
import { useVoice } from "@/lib/voice";
import { ProductCard } from "./ProductCard";
import { QuickView } from "./QuickView";

/**
 * Clicking a product opens the quick view AND starts the AI narrator in the
 * same tap, so the browser allows the audio to play.
 */
export function ProductGrid({ products }: { products: Product[] }) {
  const [open, setOpen] = useState<Product | null>(null);
  const play = useVoice((s) => s.play);

  const onOpen = (p: Product) => {
    setOpen(p);
    play(p);
  };

  return (
    <LayoutGroup>
      <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
        <AnimatePresence mode="popLayout">
          {products.map((p) => (
            <ProductCard key={p.slug} product={p} onOpen={onOpen} />
          ))}
        </AnimatePresence>
      </div>
      <QuickView product={open} onClose={() => setOpen(null)} />
    </LayoutGroup>
  );
}
