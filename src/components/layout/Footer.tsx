"use client";

import { Facebook, Leaf, MessageCircle, Phone } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FDA_DISCLAIMER, shop } from "@/lib/config";

export function Footer() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;

  return (
    <footer className="grain relative mt-24 overflow-hidden bg-cream-100 text-forest-950">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-16 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="grid size-9 place-items-center rounded-full bg-leaf-500 text-forest-950">
              <Leaf className="size-4.5" />
            </span>
            <span className="font-display text-xl">{shop.name}</span>
          </div>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-forest-900/75">
            An independent reseller of genuine Santé products, serving families in {shop.city}.
          </p>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-leaf-700">Shop</h3>
          <ul className="mt-4 space-y-2 text-sm">
            <li><Link href="/shop" className="hover:text-leaf-700">All products</Link></li>
            <li><Link href="/shop?c=barley" className="hover:text-leaf-700">Santé Barley</Link></li>
            <li><Link href="/shop?c=drinks" className="hover:text-leaf-700">Special drinks</Link></li>
            <li><Link href="/#how-to-order" className="hover:text-leaf-700">How to order</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-leaf-700">Talk to us</h3>
          <ul className="mt-4 space-y-3 text-sm">
            {shop.messengerUrl && (
              <li>
                <a href={shop.messengerUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 hover:text-leaf-700">
                  <MessageCircle className="size-4" /> Message us on Messenger
                </a>
              </li>
            )}
            {shop.facebookUrl && (
              <li>
                <a href={shop.facebookUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 hover:text-leaf-700">
                  <Facebook className="size-4" /> Find us on Facebook
                </a>
              </li>
            )}
            {shop.phone && (
              <li>
                <a href={`tel:${shop.phone}`} className="inline-flex items-center gap-2 hover:text-leaf-700">
                  <Phone className="size-4" /> {shop.phone}
                </a>
              </li>
            )}
          </ul>
        </div>
      </div>

      <div className="border-t border-forest-900/10">
        <div className="mx-auto max-w-6xl space-y-2 px-6 py-6 text-xs text-forest-900/70">
          <p>{FDA_DISCLAIMER}</p>
          <p>
            Santé and its product names are trademarks of their owner. {shop.name} is an independent
            reseller and is not the official Santé website.
          </p>
          <p>© {new Date().getFullYear()} {shop.name}</p>
        </div>
      </div>
    </footer>
  );
}
