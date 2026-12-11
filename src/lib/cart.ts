"use client";

import { useEffect, useState } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Product } from "./types";

export interface CartItem {
  slug: string;
  name: string;
  price: number;
  size: string | null;
  accent: string;
  image_url: string | null;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  add: (p: Product, qty?: number) => void;
  setQty: (slug: string, qty: number) => void;
  remove: (slug: string) => void;
  clear: () => void;
  open: () => void;
  close: () => void;
}

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      isOpen: false,
      add: (p, qty = 1) =>
        set((s) => {
          const found = s.items.find((i) => i.slug === p.slug);
          const items = found
            ? s.items.map((i) =>
                i.slug === p.slug
                  ? { ...i, quantity: Math.min(50, i.quantity + qty) }
                  : i,
              )
            : [
                ...s.items,
                {
                  slug: p.slug,
                  name: p.name,
                  price: p.price,
                  size: p.size,
                  accent: p.accent,
                  image_url: p.image_url,
                  quantity: qty,
                },
              ];
          return { items, isOpen: true };
        }),
      setQty: (slug, qty) =>
        set((s) => ({
          items:
            qty <= 0
              ? s.items.filter((i) => i.slug !== slug)
              : s.items.map((i) =>
                  i.slug === slug ? { ...i, quantity: Math.min(50, qty) } : i,
                ),
        })),
      remove: (slug) =>
        set((s) => ({ items: s.items.filter((i) => i.slug !== slug) })),
      clear: () => set({ items: [] }),
      open: () => set({ isOpen: true }),
      close: () => set({ isOpen: false }),
    }),
    {
      name: "sante-cart",
      partialize: (s) => ({ items: s.items }),
    },
  ),
);

export const cartCount = (items: CartItem[]) =>
  items.reduce((n, i) => n + i.quantity, 0);
export const cartSubtotal = (items: CartItem[]) =>
  items.reduce((n, i) => n + i.price * i.quantity, 0);

/** Avoids hydration mismatches for values read from localStorage. */
export function useHydrated() {
  const [ok, setOk] = useState(false);
  useEffect(() => setOk(true), []);
  return ok;
}
