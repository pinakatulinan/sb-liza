"use client";

import { create } from "zustand";

/**
 * One shared narrator for the whole site: only one product talks at a time.
 *
 * 1. Tries the AI voice from /api/voice (ElevenLabs, cached in Supabase Storage).
 * 2. If that isn't configured or fails, falls back to the browser's built-in voice.
 *
 * play() must be called directly inside a click handler so browsers allow audio.
 */

export interface Speakable {
  slug: string;
  name: string;
  voice_script: string;
}

type Status = "idle" | "loading" | "playing" | "paused";

interface VoiceState {
  current: Speakable | null;
  status: Status;
  progress: number; // 0..1, drives the live captions
  engine: "ai" | "browser" | null;
  play: (p: Speakable) => void;
  toggle: () => void;
  stop: () => void;
}

/** Narrator loudness, from 0 (silent) to 1 (full volume). */
const VOLUME = 0.15;

let audio: HTMLAudioElement | null = null;
let utterance: SpeechSynthesisUtterance | null = null;

const hasSpeech = () =>
  typeof window !== "undefined" && "speechSynthesis" in window;

function teardown() {
  if (audio) {
    const a = audio;
    audio = null;
    a.onplaying = a.onpause = a.onended = a.onerror = a.ontimeupdate = null;
    a.pause();
    a.removeAttribute("src");
    a.load();
  }
  if (hasSpeech()) window.speechSynthesis.cancel();
  utterance = null;
}

function pickVoice(): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis.getVoices();
  return (
    voices.find((v) => /en-PH|fil/i.test(v.lang)) ??
    voices.find((v) => /^en/i.test(v.lang) && /female|samantha|google us english|zira|aria/i.test(v.name)) ??
    voices.find((v) => /^en/i.test(v.lang))
  );
}

export const useVoice = create<VoiceState>((set, get) => {
  const speakWithBrowser = (p: Speakable) => {
    if (!hasSpeech()) {
      set({ status: "idle", current: null, engine: null });
      return;
    }
    const u = new SpeechSynthesisUtterance(p.voice_script);
    utterance = u;
    const v = pickVoice();
    if (v) u.voice = v;
    u.volume = VOLUME;
    u.rate = 0.97;
    u.pitch = 1.03;
    const total = Math.max(1, p.voice_script.length);
    u.onstart = () => utterance === u && set({ status: "playing", engine: "browser" });
    u.onboundary = (e) => utterance === u && set({ progress: e.charIndex / total });
    u.onend = () => utterance === u && set({ status: "idle", progress: 1 });
    u.onerror = () => utterance === u && set({ status: "idle" });
    window.speechSynthesis.speak(u);
  };

  return {
    current: null,
    status: "idle",
    progress: 0,
    engine: null,

    play(p) {
      teardown();
      set({ current: p, status: "loading", progress: 0, engine: "ai" });

      const a = new Audio();
      audio = a;
      a.volume = VOLUME;
      a.preload = "auto";
      a.src = `/api/voice?slug=${encodeURIComponent(p.slug)}`;

      a.ontimeupdate = () => {
        if (audio === a && a.duration) set({ progress: a.currentTime / a.duration });
      };
      a.onplaying = () => audio === a && set({ status: "playing" });
      a.onpause = () => audio === a && !a.ended && set({ status: "paused" });
      a.onended = () => audio === a && set({ status: "idle", progress: 1 });

      let fellBack = false;
      const fallback = () => {
        if (audio !== a || fellBack) return;
        fellBack = true;
        audio = null;
        speakWithBrowser(p);
      };
      a.onerror = fallback;
      a.play().catch((err: DOMException) => {
        // Autoplay blocked: keep it ready so one tap on "Play" starts it.
        if (err?.name === "NotAllowedError") set({ status: "paused" });
        else if (err?.name !== "AbortError") fallback();
      });
    },

    toggle() {
      const { status, current, engine } = get();
      if (!current) return;
      if (engine === "ai" && audio) {
        if (audio.paused) audio.play().catch(() => {});
        else audio.pause();
        return;
      }
      if (engine === "browser" && hasSpeech()) {
        const s = window.speechSynthesis;
        if (status === "playing") {
          s.pause();
          set({ status: "paused" });
        } else if (s.paused) {
          s.resume();
          set({ status: "playing" });
        } else {
          get().play(current);
        }
        return;
      }
      get().play(current);
    },

    stop() {
      teardown();
      set({ current: null, status: "idle", progress: 0, engine: null });
    },
  };
});
