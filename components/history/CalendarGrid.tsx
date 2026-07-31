"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { toLocalDateString, todayLocalDateString } from "@/lib/streak";
import type { Session } from "@/lib/types";

const WEEKDAY_LABELS = ["S", "M", "T", "W", "T", "F", "S"];
const MONTH_LABELS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

type CalendarGridProps = {
  year: number;
  month: number; // 0-indexed
  sessions: Session[];
  selectedDate: string | null;
  onSelectDate: (date: string) => void;
  onPrevMonth: () => void;
  onNextMonth: () => void;
};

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
  const today = todayLocalDateString();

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
        <span className="text-sm font-semibold text-foreground">
          {MONTH_LABELS[month]} {year}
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

      <div className="grid grid-cols-7 gap-y-2">
        {WEEKDAY_LABELS.map((label, i) => (
          <div
            key={i}
            className="text-center text-[11px] font-semibold text-muted"
          >
            {label}
          </div>
        ))}

        {cells.map((date, i) => {
          if (!date) return <div key={`blank-${i}`} />;
          const session = sessionByDate.get(date);
          const dayNumber = Number(date.slice(-2));
          const isToday = date === today;
          const isSelected = date === selectedDate;

          return (
            <button
              key={date}
              type="button"
              onClick={() => onSelectDate(date)}
              className="flex flex-col items-center gap-0.5 py-0.5"
            >
              <span
                className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-medium ${
                  isSelected
                    ? "bg-accent-blue text-white"
                    : isToday
                      ? "border border-accent-blue text-foreground"
                      : "text-foreground"
                }`}
              >
                {dayNumber}
              </span>
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  session
                    ? session.allPassed
                      ? "bg-accent-green"
                      : "bg-accent-red"
                    : "bg-transparent"
                }`}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
