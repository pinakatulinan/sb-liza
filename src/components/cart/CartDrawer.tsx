"use client";

import { AnimatePresence, motion } from "motion/react";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";
import { cartSubtotal, useCart } from "@/lib/cart";
import { shop } from "@/lib/config";
import { EASE, formatPeso } from "@/lib/utils";
import { ProductArt } from "../product/ProductArt";

export function CartDrawer() {
  const { items, isOpen, close, setQty, remove } = useCart();
  const subtotal = cartSubtotal(items);
  const toFree = shop.freeShippingMin > 0 ? Math.max(0, shop.freeShippingMin - subtotal) : 0;

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [isOpen, close]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50">
          <motion.div
            className="absolute inset-0 bg-forest-950/25 backdrop-blur-sm"
            onClick={close}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
          <motion.aside
            role="dialog"
            aria-label="Your cart"
            data-lenis-prevent
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.55, ease: EASE }}
            className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-cream-50 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-forest-900/10 px-6 py-5">
              <h2 className="font-display text-2xl">Your cart</h2>
              <button onClick={close} aria-label="Close cart" className="grid size-11 place-items-center rounded-full hover:bg-cream-100">
                <X className="size-5" />
              </button>
            </div>

            {items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
                <motion.div
                  initial={{ scale: 0.6, rotate: -10 }}
                  animate={{ scale: 1, rotate: 0 }}
                  className="grid size-20 place-items-center rounded-full bg-leaf-100 text-leaf-600"
                >
                  <ShoppingBag className="size-9" />
                </motion.div>
                <p className="text-forest-900/70">Your cart is empty.</p>
                <Link href="/shop" onClick={close} className="rounded-full bg-leaf-500 px-6 py-3 font-semibold text-forest-950">
                  Browse products
                </Link>
              </div>
            ) : (
              <>
                {toFree > 0 && (
                  <div className="mx-6 mt-4 rounded-2xl bg-leaf-100 px-4 py-3 text-sm">
                    Add <b>{formatPeso(toFree)}</b> more for free delivery
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white">
                      <motion.div
                        className="h-full bg-leaf-500"
                        animate={{ width: `${Math.min(100, (subtotal / shop.freeShippingMin) * 100)}%` }}
                      />
                    </div>
                  </div>
                )}
                <ul className="flex-1 space-y-3 overflow-y-auto px-6 py-4">
                  <AnimatePresence initial={false}>
                    {items.map((i) => (
                      <motion.li
                        key={i.slug}
                        layout
                        initial={{ opacity: 0, x: 30 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 60, height: 0, marginTop: 0 }}
                        transition={{ duration: 0.35, ease: EASE }}
                        className="flex gap-4 rounded-3xl bg-white p-3 ring-1 ring-forest-900/5"
                      >
                        <div className="size-20 shrink-0 rounded-2xl bg-cream-100">
                          <ProductArt
                            product={{ name: i.name, category: "barley", accent: i.accent, image_url: i.image_url, size: i.size }}
                            sizes="80px"
                          />
                        </div>
                        <div className="flex min-w-0 flex-1 flex-col">
                          <div className="flex items-start justify-between gap-2">
                            <p className="font-medium leading-snug">{i.name}</p>
                            <button onClick={() => remove(i.slug)} aria-label={`Remove ${i.name}`} className="text-forest-900/40 hover:text-red-600">
                              <Trash2 className="size-4" />
                            </button>
                          </div>
                          <div className="mt-auto flex items-center justify-between">
                            <div className="flex items-center rounded-full bg-cream-100">
                              <button aria-label="Less" onClick={() => setQty(i.slug, i.quantity - 1)} className="grid size-9 place-items-center">
                                <Minus className="size-3.5" />
                              </button>
                              <span className="w-6 text-center text-sm font-semibold tabular-nums">{i.quantity}</span>
                              <button aria-label="More" onClick={() => setQty(i.slug, i.quantity + 1)} className="grid size-9 place-items-center">
                                <Plus className="size-3.5" />
                              </button>
                            </div>
                            <span className="font-semibold">{formatPeso(i.price * i.quantity)}</span>
                          </div>
                        </div>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
                <div className="border-t border-forest-900/10 p-6">
                  <div className="flex justify-between text-lg">
                    <span>Subtotal</span>
                    <span className="font-semibold">{formatPeso(subtotal)}</span>
                  </div>
                  <p className="mt-1 text-sm text-forest-900/60">Delivery fee is calculated at checkout.</p>
                  <Link
                    href="/checkout"
                    onClick={close}
                    className="mt-4 flex h-14 items-center justify-center rounded-full bg-leaf-500 text-lg font-semibold text-forest-950 transition hover:bg-leaf-400 active:scale-[.98]"
                  >
                    Checkout
                  </Link>
                </div>
              </>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
