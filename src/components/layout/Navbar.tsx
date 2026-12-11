"use client";

import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { Leaf, Menu, ShoppingBag, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { cartCount, useCart, useHydrated } from "@/lib/cart";
import { shop } from "@/lib/config";
import { cn, EASE } from "@/lib/utils";

const links = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/#how-to-order", label: "How to order" },
];

export function Navbar() {
  const pathname = usePathname();
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 24));

  const hydrated = useHydrated();
  const count = useCart((s) => cartCount(s.items));
  const openCart = useCart((s) => s.open);

  if (pathname.startsWith("/admin")) return null;

  return (
    <header className="fixed inset-x-0 top-0 z-40 px-3 pt-3 sm:px-6">
      <motion.nav
        initial={{ y: -40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.7, ease: EASE }}
        className={cn(
          "mx-auto flex max-w-6xl items-center justify-between rounded-full px-4 py-2.5 transition-all duration-500 sm:px-6",
          scrolled
            ? "bg-cream-50/80 shadow-[0_8px_30px_-12px_rgba(7,34,25,.25)] ring-1 ring-forest-900/5 backdrop-blur-xl"
            : "bg-transparent",
          "text-forest-900",
        )}
      >
        <Link href="/" className="group flex items-center gap-2">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-leaf-500 text-forest-950 transition-transform duration-500 group-hover:rotate-[20deg]">
            <Leaf className="size-4.5" />
          </span>
          <span className="font-display text-base font-semibold leading-tight tracking-tight sm:text-lg">{shop.name}</span>
        </Link>

        <ul className="hidden items-center gap-1 md:flex">
          {links.map((l) => {
            const active = l.href === "/" ? pathname === "/" : pathname.startsWith(l.href.split("#")[0]) && l.href !== "/#how-to-order";
            return (
              <li key={l.href} className="relative">
                <Link href={l.href} className="relative z-10 block px-4 py-2 text-sm font-medium">
                  {l.label}
                </Link>
                {active && (
                  <motion.span
                    layoutId="nav-pill"
                    className="absolute inset-0 rounded-full bg-leaf-400/50"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                )}
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-2">
          <button
            onClick={openCart}
            aria-label="Open cart"
            className="relative grid size-11 place-items-center rounded-full bg-leaf-500 text-forest-950 transition hover:scale-105 hover:bg-leaf-400 active:scale-95"
          >
            <ShoppingBag className="size-5" />
            <AnimatePresence>
              {hydrated && count > 0 && (
                <motion.span
                  key={count}
                  initial={{ scale: 0.4, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.4, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 500, damping: 18 }}
                  className="absolute -right-1 -top-1 grid min-w-5 place-items-center rounded-full bg-gold-400 px-1 text-xs font-bold text-forest-950"
                >
                  {count}
                </motion.span>
              )}
            </AnimatePresence>
          </button>
          <button
            onClick={() => setMenu((m) => !m)}
            aria-label="Menu"
            className="grid size-11 place-items-center rounded-full ring-1 ring-forest-900/10 md:hidden"
          >
            {menu ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </motion.nav>

      <AnimatePresence>
        {menu && (
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ duration: 0.3, ease: EASE }}
            className="mx-auto mt-2 max-w-6xl rounded-3xl bg-cream-50/95 p-3 shadow-xl ring-1 ring-forest-900/5 backdrop-blur-xl md:hidden"
          >
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setMenu(false)}
                className="block rounded-2xl px-4 py-3.5 text-lg font-medium hover:bg-leaf-100"
              >
                {l.label}
              </Link>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
