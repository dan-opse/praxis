"use client";

import { CalendarClock, Flame, ShieldCheck, Tag, TriangleAlert } from "lucide-react";
import type { WeeklyReport } from "@/lib/analytics";
import { parseLocalDate } from "@/lib/date";
import { VIOLATION_REASON_TAGS } from "@/lib/types";

export function WeeklyReportCard({ report }: { report: WeeklyReport }) {
  const rangeLabel = `${parseLocalDate(report.weekStart).toLocaleDateString(
    undefined,
    { month: "short", day: "numeric" }
  )}–${parseLocalDate(report.weekEnd).toLocaleDateString(undefined, {
    day: "numeric",
  })}`;

  const reasonLabel = report.mostCommonViolationReason
    ? VIOLATION_REASON_TAGS.find(
        (t) => t.value === report.mostCommonViolationReason!.tag
      )?.label ?? report.mostCommonViolationReason.tag
    : null;

  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <div className="mb-3 flex items-center gap-2">
        <CalendarClock size={16} className="text-accent-blue" />
        <span className="text-xs font-bold uppercase tracking-wide text-accent-blue">
          This Week
        </span>
        <span className="ml-auto text-xs font-medium text-muted">
          {rangeLabel}
        </span>
      </div>

      <p className="text-2xl font-extrabold text-foreground">
        {report.perfectDays}/{report.tradingDaysElapsed}{" "}
        <span className="text-sm font-medium text-muted">perfect days</span>
      </p>

      <div className="mt-4 flex flex-col gap-2.5 border-t border-border pt-3.5">
        <div className="flex items-center gap-2.5 text-sm">
          <Flame
            size={15}
            className="shrink-0 text-accent-gold"
            fill="currentColor"
            strokeWidth={0}
          />
          <span className="text-foreground">
            Current streak:{" "}
            <span className="font-semibold">
              {report.currentStreak}{" "}
              {report.currentStreak === 1 ? "day" : "days"}
            </span>
          </span>
        </div>

        {report.weakestRule ? (
          <div className="flex items-start gap-2.5 text-sm">
            <TriangleAlert
              size={15}
              className="mt-0.5 shrink-0 text-accent-red"
            />
            <span className="text-foreground">
              Weakest rule:{" "}
              <span className="font-semibold">{report.weakestRule.text}</span>{" "}
              — broken {report.weakestRule.brokenCount}x
            </span>
          </div>
        ) : (
          <div className="flex items-center gap-2.5 text-sm">
            <ShieldCheck size={15} className="shrink-0 text-accent-green" />
            <span className="text-accent-green">
              No rules broken this week
            </span>
          </div>
        )}

        {reasonLabel ? (
          <div className="flex items-center gap-2.5 text-sm">
            <Tag size={15} className="shrink-0 text-muted" />
            <span className="text-foreground">
              Most common reason:{" "}
              <span className="font-semibold">{reasonLabel}</span>
            </span>
          </div>
        ) : null}
      </div>
    </div>
  );
}
