import Image from "next/image";
import type { Product } from "@/lib/types";
import { cn } from "@/lib/utils";

type ArtProduct = Pick<Product, "name" | "category" | "accent" | "image_url" | "size">;

/**
 * Shows the real product photo when one is uploaded, otherwise draws a clean
 * stylised pack in the product's accent colour so the shop never looks empty.
 */
export function ProductArt({
  product,
  className,
  priority,
  sizes = "(max-width: 768px) 50vw, 25vw",
}: {
  product: ArtProduct;
  className?: string;
  priority?: boolean;
  sizes?: string;
}) {
  if (product.image_url) {
    return (
      <div className={cn("relative h-full w-full", className)}>
        <div className="absolute inset-[11%]">
          <Image
            src={product.image_url}
            alt={product.name}
            fill
            priority={priority}
            sizes={sizes}
            className="object-contain drop-shadow-[0_24px_30px_rgba(7,34,25,.25)]"
          />
        </div>
      </div>
    );
  }

  const isBox = product.category !== "barley" || product.size?.includes("×");
  const short = product.name.replace(/^Santé\s*/, "").replace(/^Moments\s*/, "");

  return (
    <div className={cn("relative grid h-full w-full place-items-center", className)} aria-label={product.name} role="img">
      <div
        className={cn(
          "relative flex flex-col overflow-hidden shadow-[0_30px_40px_-18px_rgba(7,34,25,.45)]",
          isBox ? "aspect-[4/5] w-[58%] rounded-[14px]" : "aspect-[3/4] w-[50%] rounded-[22px]",
        )}
        style={{
          background: `linear-gradient(155deg, ${product.accent} 0%, color-mix(in oklab, ${product.accent} 55%, #072219) 100%)`,
        }}
      >
        {!isBox && <div className="h-[13%] w-full bg-forest-950/80" />}
        <div className="absolute inset-y-0 left-[12%] w-[14%] bg-white/15 blur-[2px]" />
        <div className="relative mt-auto mb-[14%] mx-[10%] rounded-lg bg-cream-50/95 px-2 py-2.5 text-center">
          <div className="font-display text-[clamp(10px,1.6vw,15px)] font-semibold leading-tight text-forest-900">
            {short}
          </div>
          {product.size && (
            <div className="mt-0.5 text-[clamp(8px,1vw,11px)] text-forest-800/70">{product.size}</div>
          )}
        </div>
        <div className="absolute left-1/2 top-[22%] -translate-x-1/2 font-display text-[clamp(14px,2.4vw,26px)] font-semibold italic text-cream-50/95">
          Santé
        </div>
      </div>
    </div>
  );
}
