"use client";

import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { addTradingDays, latestLoggableDate } from "@/lib/marketHours";
import { parseLocalDate } from "@/lib/date";
import { formatDisplayDate } from "@/lib/streak";

type DayNavigatorProps = {
  date: string;
  onDateChange: (date: string) => void;
  className?: string;
};

export function DayNavigator({
  date,
  onDateChange,
  className = "",
}: DayNavigatorProps) {
  const touchStartX = useRef<number | null>(null);
  const latest = latestLoggableDate();
  const canGoForward = date < latest;

  function goBack() {
    onDateChange(addTradingDays(date, -1));
  }

  function goForward() {
    const next = addTradingDays(date, 1);
    if (next <= latest) {
      onDateChange(next);
    }
  }

  return (
    <div
      className={`flex items-center justify-between rounded-2xl border border-border bg-surface px-2 py-2 ${className}`}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
        const diff = endX - touchStartX.current;
        if (Math.abs(diff) >= 48) {
          if (diff > 0) goBack();
          else goForward();
        }
        touchStartX.current = null;
      }}
    >
      <button
        type="button"
        onClick={goBack}
        className="rounded-full p-2 text-muted active:opacity-60"
        aria-label="Previous day"
      >
        <ChevronLeft size={20} />
      </button>

      <div className="min-w-0 flex-1 px-2 text-center">
        <p className="truncate text-sm font-semibold text-foreground">
          {formatDisplayDate(date)}
        </p>
        {date !== latest ? (
          <p className="truncate text-xs text-muted">
            {parseLocalDate(date).toLocaleDateString(undefined, {
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
          </p>
        ) : null}
      </div>

      <button
        type="button"
        onClick={goForward}
        disabled={!canGoForward}
        className="rounded-full p-2 text-muted disabled:opacity-25 active:opacity-60"
        aria-label="Next day"
      >
        <ChevronRight size={20} />
      </button>
    </div>
  );
}
