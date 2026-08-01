"use client";

import { Flame } from "lucide-react";
import { isLoggingBlockedNow } from "@/lib/marketHours";

export function StreakHero({ streak }: { streak: number }) {
  const paused = isLoggingBlockedNow() && streak > 0;

  return (
    <div className="mt-6 flex flex-col items-center text-center">
      <div className="relative mb-1 flex h-16 w-16 items-center justify-center">
        <div className="absolute inset-0 rounded-full bg-accent-gold/25 blur-xl" />
        <Flame
          size={44}
          className="relative text-accent-gold drop-shadow-[0_0_12px_rgba(245,166,35,0.5)]"
          fill="currentColor"
          strokeWidth={0}
        />
      </div>
      <div className="text-6xl font-extrabold tracking-tight text-foreground">
        {streak}
      </div>
      <div className="mt-1 text-lg font-semibold text-foreground">
        Day Streak
      </div>
      <p className="mt-0.5 text-sm text-muted">
        {paused
          ? "Streak paused — picks up Monday"
          : "Days you followed your rules"}
      </p>
    </div>
  );
}
