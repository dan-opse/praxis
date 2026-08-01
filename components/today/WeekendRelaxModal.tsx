"use client";

import { useEffect, useState } from "react";
import { Palmtree, X } from "lucide-react";
import { isWeekendDate, todayEtDateString } from "@/lib/marketHours";
import { prefersReducedMotion } from "@/lib/motion";

const DISMISS_KEY = "praxis:weekend-relax-dismissed";

export function WeekendRelaxModal() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!isWeekendDate(todayEtDateString())) return;
    if (typeof window === "undefined") return;
    try {
      if (sessionStorage.getItem(DISMISS_KEY)) return;
    } catch {
      // sessionStorage may be unavailable (private mode) — show anyway.
    }
    setOpen(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  function dismiss() {
    setOpen(false);
    try {
      sessionStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // ignore
    }
  }

  if (!open) return null;

  const reduce = prefersReducedMotion();
  const cardAnim = reduce
    ? { animation: "weekend-fade 200ms ease both" }
    : { animation: "weekend-pop 420ms cubic-bezier(0.22, 1, 0.36, 1) both" };
  const floatAnim = reduce
    ? undefined
    : { animation: "weekend-icon 3.2s ease-in-out infinite" };
  const breatheAnim = reduce
    ? undefined
    : { animation: "weekend-breathe 3.2s ease-in-out infinite" };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center px-6"
      style={{ animation: "weekend-fade 200ms ease both" }}
      role="dialog"
      aria-modal="true"
      aria-label="Weekend reminder"
    >
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-md"
        onClick={dismiss}
      />

      <div
        className="relative w-full max-w-sm overflow-hidden rounded-3xl border border-border bg-surface-elevated px-6 pb-7 pt-9 text-center shadow-2xl"
        style={cardAnim}
      >
        <button
          type="button"
          onClick={dismiss}
          className="absolute right-3 top-3 rounded-full p-2 text-muted active:opacity-60"
          aria-label="Close"
        >
          <X size={20} />
        </button>

        <div className="relative mx-auto mb-5 flex h-24 w-24 items-center justify-center">
          <div
            className="absolute inset-0 rounded-full bg-accent-gold"
            style={breatheAnim}
          />
          <Palmtree
            size={40}
            className="relative text-accent-gold"
            style={{
              ...floatAnim,
              transformBox: "fill-box",
              transformOrigin: "center",
            }}
          />
        </div>

        <h2 className="text-xl font-bold text-foreground">Markets are closed</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          It&apos;s the weekend. Step away from the screen, relax, and let the
          charts rest. The market will be here when you get back.
        </p>

        <button
          type="button"
          onClick={dismiss}
          className="mt-6 w-full rounded-2xl bg-accent-gold px-5 py-3 text-sm font-semibold text-black active:opacity-80"
        >
          Enjoy the weekend
        </button>
      </div>
    </div>
  );
}
