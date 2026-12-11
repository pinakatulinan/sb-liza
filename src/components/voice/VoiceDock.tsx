"use client";

import { AnimatePresence, motion } from "motion/react";
import { Pause, Play, X } from "lucide-react";
import { useVoice } from "@/lib/voice";
import { EASE } from "@/lib/utils";
import { Waveform } from "./Waveform";

/** Floating "now playing" pill so customers can always pause the narrator. */
export function VoiceDock() {
  const { current, status, progress, engine, toggle, stop } = useVoice();
  const visible = current && status !== "idle";

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ duration: 0.5, ease: EASE }}
          className="fixed inset-x-3 bottom-4 z-[60] mx-auto max-w-md overflow-hidden rounded-full bg-white text-forest-950 shadow-2xl ring-1 ring-forest-900/10 sm:bottom-6"
          role="status"
          aria-live="polite"
        >
          <div className="flex items-center gap-3 py-2 pl-2 pr-3">
            <button
              onClick={toggle}
              aria-label={status === "playing" ? "Pause" : "Play"}
              className="grid size-10 shrink-0 place-items-center rounded-full bg-leaf-500 text-forest-950 transition active:scale-90"
            >
              {status === "playing" ? <Pause className="size-4" /> : <Play className="size-4 translate-x-px" />}
            </button>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-leaf-700">
                {status === "playing" ? <Waveform bars={3} /> : null}
                {status === "loading" ? "Getting ready…" : engine === "browser" ? "Narrator" : "AI narrator"}
              </div>
              <div className="truncate text-sm font-medium">{current.name}</div>
            </div>
            <button onClick={stop} aria-label="Stop narration" className="grid size-9 place-items-center rounded-full hover:bg-cream-100">
              <X className="size-4" />
            </button>
          </div>
          <motion.div
            className="absolute bottom-0 left-0 h-[3px] bg-leaf-600"
            animate={{ width: `${Math.round(progress * 100)}%` }}
            transition={{ ease: "linear", duration: 0.25 }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
