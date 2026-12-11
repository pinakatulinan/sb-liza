"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";
import { getProductPhotos } from "@/lib/product-photos";
import type { Product } from "@/lib/types";
import { cn } from "@/lib/utils";
import { ProductArt } from "./ProductArt";

/**
 * Sliding product pictures. Uses native scroll-snap, so phones get real swiping
 * and the arrows, dots and thumbnails just scroll to a slide.
 */
export function ProductSlides({
  product,
  sizes,
  priority,
  small,
  thumbs,
  className,
  style,
}: {
  product: Product;
  sizes?: string;
  priority?: boolean;
  /** Card version: arrows appear on hover; touch screens swipe instead. */
  small?: boolean;
  thumbs?: boolean;
  /** Frame around the pictures. It must set a size and `relative`. */
  className?: string;
  style?: React.CSSProperties;
}) {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const photos = getProductPhotos(product);
  const many = photos.length > 1;

  const goTo = (i: number) => {
    const el = track.current;
    if (!el) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({
      left: ((i + photos.length) % photos.length) * el.clientWidth,
      behavior: calm ? "auto" : "smooth",
    });
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!many || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
    e.preventDefault();
    goTo(index + (e.key === "ArrowRight" ? 1 : -1));
  };

  const arrow = (dir: -1 | 1) => (
    <button
      type="button"
      onClick={(e) => {
        // Inside a card, a tap anywhere else opens the product.
        e.stopPropagation();
        goTo(index + dir);
      }}
      aria-label={`${dir < 0 ? "Previous" : "Next"} picture of ${product.name}`}
      className={cn(
        "absolute top-1/2 z-10 -translate-y-1/2 place-items-center rounded-full bg-cream-50/90 text-forest-900 shadow-md ring-1 ring-forest-900/10 backdrop-blur transition hover:bg-white active:scale-90",
        small
          ? "hidden size-9 opacity-0 focus-visible:opacity-100 group-hover:opacity-100 [@media(hover:hover)]:grid"
          : "grid size-11",
        dir < 0 ? (small ? "left-2" : "left-3") : small ? "right-2" : "right-3",
      )}
    >
      {dir < 0 ? <ChevronLeft className="size-5" /> : <ChevronRight className="size-5" />}
    </button>
  );

  return (
    <div onKeyDown={onKeyDown} className={thumbs ? undefined : "absolute inset-0"}>
      <div className={className ?? "absolute inset-0"} style={style}>
        <div
          ref={track}
          onScroll={(e) => {
            const el = e.currentTarget;
            if (el.clientWidth) setIndex(Math.round(el.scrollLeft / el.clientWidth));
          }}
          className="absolute inset-0 flex snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {many ? (
            photos.map((p, i) => (
              <div key={p.src} className="h-full w-full shrink-0 snap-center snap-always">
                <ProductArt
                  product={{ ...product, name: `${product.name}: ${p.alt}`, image_url: p.src }}
                  priority={priority && i === 0}
                  sizes={sizes}
                />
              </div>
            ))
          ) : (
            <ProductArt product={product} priority={priority} sizes={sizes} />
          )}
        </div>

        {many && (
          <>
            {arrow(-1)}
            {arrow(1)}
            <div
              className={cn(
                "pointer-events-none absolute inset-x-0 bottom-4 flex gap-1.5",
                small ? "justify-start px-4 sm:justify-center" : "justify-center",
              )}
              aria-hidden
            >
              {photos.map((p, i) => (
                <span
                  key={p.src}
                  className={cn(
                    "h-1.5 rounded-full transition-all duration-300",
                    i === index ? "w-5 bg-leaf-600" : "w-1.5 bg-forest-900/25",
                  )}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {thumbs && many && (
        <div className="mt-4 grid grid-cols-5 gap-2 sm:gap-3">
          {photos.map((p, i) => (
            <button
              key={p.src}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`Show picture: ${p.alt}`}
              aria-pressed={i === index}
              className={cn(
                "relative aspect-square rounded-2xl bg-cream-100 ring-2 transition",
                i === index ? "ring-leaf-600" : "ring-transparent hover:ring-leaf-400",
              )}
            >
              <Image src={p.src} alt="" fill sizes="110px" className="object-contain p-2" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
