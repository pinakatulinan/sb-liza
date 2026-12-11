"use client";

import { useMemo } from "react";
import { useVoice } from "@/lib/voice";
import { cn } from "@/lib/utils";

/**
 * Live captions: words light up as the narrator reads them.
 * Helps older customers and anyone browsing with the sound off.
 */
export function Captions({ slug, text, className }: { slug: string; text: string; className?: string }) {
  const { current, status, progress } = useVoice();
  const words = useMemo(() => text.split(/\s+/).filter(Boolean), [text]);
  const active = current?.slug === slug && status !== "idle";
  const upTo = active ? Math.floor(progress * words.length) : -1;

  return (
    <p className={cn("leading-relaxed", className)}>
      {words.map((w, i) => (
        <span
          key={i}
          className={cn(
            "transition-colors duration-300",
            !active ? "text-forest-900/70" : i <= upTo ? "text-forest-950" : "text-forest-900/30",
          )}
        >
          {w}{" "}
        </span>
      ))}
    </p>
  );
}
