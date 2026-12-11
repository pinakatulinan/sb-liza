import { Leaf } from "lucide-react";

const items = [
  "New Zealand barley",
  "Genuine Santé products",
  "Cash on delivery",
  "GCash and Maya accepted",
  "Fast local delivery",
  "Tap a product to listen",
];

export function Marquee() {
  const row = [...items, ...items];
  return (
    <div className="overflow-hidden border-y border-forest-900/10 bg-leaf-400 py-4 text-forest-950">
      <div className="flex w-max animate-marquee gap-10 whitespace-nowrap hover:[animation-play-state:paused]">
        {row.map((t, i) => (
          <span key={i} className="flex items-center gap-10 font-display text-xl italic">
            {t} <Leaf className="size-4" />
          </span>
        ))}
      </div>
    </div>
  );
}
