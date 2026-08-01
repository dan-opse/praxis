"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { isWeekendDate, latestLoggableDate } from "@/lib/marketHours";
import { toLocalDateString } from "@/lib/streak";
import type { Session } from "@/lib/types";

const WEEKDAY_LABELS = ["S", "M", "T", "W", "T", "F", "S"];

type CalendarGridProps = {
  year: number;
  month: number; // 0-indexed
  sessions: Session[];
  selectedDate: string | null;
  onSelectDate: (date: string) => void;
  onPrevMonth: () => void;
  onNextMonth: () => void;
};

function sessionLabel(session: Session): string | null {
  const total = session.ruleResults.length;
  if (total === 0) return null;
  const passed = session.ruleResults.filter((result) => result.passed).length;
  return `${passed}/${total}`;
}

export function CalendarGrid({
  year,
  month,
  sessions,
  selectedDate,
  onSelectDate,
  onPrevMonth,
  onNextMonth,
}: CalendarGridProps) {
  const sessionByDate = new Map(sessions.map((s) => [s.date, s]));
  const today = latestLoggableDate();
  const monthLabel = `${year}-${String(month + 1).padStart(2, "0")}`;

  const firstOfMonth = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startOffset = firstOfMonth.getDay();

  const cells: (string | null)[] = [
    ...Array(startOffset).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) =>
      toLocalDateString(new Date(year, month, i + 1))
    ),
  ];

  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <div className="mb-4 flex items-center justify-between">
        <button
          type="button"
          onClick={onPrevMonth}
          className="rounded-full p-1.5 text-muted active:opacity-60"
          aria-label="Previous month"
        >
          <ChevronLeft size={20} />
        </button>
        <span className="text-sm font-semibold tracking-wide text-foreground">
          {monthLabel}
        </span>
        <button
          type="button"
          onClick={onNextMonth}
          className="rounded-full p-1.5 text-muted active:opacity-60"
          aria-label="Next month"
        >
          <ChevronRight size={20} />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1.5 [grid-template-columns:repeat(7,minmax(0,1fr))]">
        {WEEKDAY_LABELS.map((label, i) => (
          <div
            key={i}
            className="flex h-5 items-center justify-center text-[11px] font-medium text-muted"
          >
            {label}
          </div>
        ))}

        {cells.map((date, i) => {
          if (!date) {
            return <div key={`blank-${i}`} className="aspect-square" aria-hidden />;
          }

          const session = sessionByDate.get(date);
          const dayNumber = Number(date.slice(-2));
          const isToday = date === today;
          const isSelected = date === selectedDate;
          const hasSession = !!session;
          const isWeekend = isWeekendDate(date);

          let tileClass =
            "flex aspect-square w-full flex-col items-center justify-start gap-0.5 rounded-[10px] px-0.5 pt-1.5 text-center ";

          if (isWeekend) {
            tileClass += "cursor-default opacity-40 ";
          } else {
            tileClass += "active:opacity-80 ";
          }

          if (hasSession) {
            tileClass += session.allPassed
              ? "bg-calendar-pass-bg"
              : "bg-calendar-fail-bg";
          } else if (isSelected && !isWeekend) {
            tileClass += "bg-accent-blue/15 ring-1 ring-accent-blue";
          } else if (isToday && !isWeekend) {
            tileClass += "ring-1 ring-accent-blue/50";
          }

          if (isSelected && hasSession && !isWeekend) {
            tileClass += " ring-2 ring-accent-blue";
          }

          const dayNumberClass = isWeekend
            ? "text-muted"
            : hasSession
              ? "text-foreground"
              : isToday
                ? "text-foreground"
                : "text-muted";

          const rulesLabel = session ? sessionLabel(session) : null;

          return (
            <button
              key={date}
              type="button"
              disabled={isWeekend}
              onClick={() => {
                if (!isWeekend) onSelectDate(date);
              }}
              className={tileClass}
              aria-disabled={isWeekend}
            >
              <span className={`text-xs font-medium leading-none ${dayNumberClass}`}>
                {dayNumber}
              </span>
              {rulesLabel && session && !isWeekend ? (
                <span
                  className={`text-[10px] font-semibold leading-tight ${
                    session.allPassed
                      ? "text-calendar-pass-fg"
                      : "text-calendar-fail-fg"
                  }`}
                >
                  {rulesLabel}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}
