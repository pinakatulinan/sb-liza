"use client";

import { Loader2, Pause, Volume2 } from "lucide-react";
import { useVoice, type Speakable } from "@/lib/voice";
import { cn } from "@/lib/utils";
import { Waveform } from "./Waveform";

export function VoiceButton({
  product,
  size = "md",
  className,
}: {
  product: Speakable;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const { current, status, play, toggle } = useVoice();
  const mine = current?.slug === product.slug;
  const state = mine ? status : "idle";

  const onClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (mine && state !== "idle") toggle();
    else play(product);
  };

  const label =
    state === "playing" ? "Pause" : state === "loading" ? "Loading…" : state === "paused" ? "Resume" : "Listen";

  return (
    <button
      onClick={onClick}
      aria-label={`${label}: hear about ${product.name}`}
      className={cn(
        "group inline-flex items-center gap-2 rounded-full font-semibold transition-all duration-300 active:scale-95",
        state === "playing"
          ? "bg-leaf-500 text-forest-950 shadow-[0_0_0_6px_rgba(108,176,67,.25)]"
          : "bg-white text-forest-900 ring-1 ring-forest-900/15 hover:bg-leaf-100",
        size === "sm" && "px-3 py-1.5 text-xs",
        size === "md" && "px-4 py-2.5 text-sm",
        size === "lg" && "px-6 py-3.5 text-base",
        className,
      )}
    >
      {state === "loading" ? (
        <Loader2 className="size-4 animate-spin" />
      ) : state === "playing" ? (
        <Waveform />
      ) : state === "paused" ? (
        <Pause className="size-4" />
      ) : (
        <Volume2 className="size-4 transition-transform group-hover:scale-110" />
      )}
      <span>{size === "lg" && state === "idle" ? "Hear about this product" : label}</span>
    </button>
  );
}
