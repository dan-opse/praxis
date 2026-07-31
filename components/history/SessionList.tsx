"use client";

import { Check, X } from "lucide-react";
import { parseLocalDate } from "@/lib/streak";
import type { Session } from "@/lib/types";

export function SessionList({
  sessions,
  onSelect,
}: {
  sessions: Session[];
  onSelect: (session: Session) => void;
}) {
  if (sessions.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-border bg-surface px-4 py-6 text-center text-sm text-muted">
        No sessions logged yet.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {sessions.map((session) => {
        const passedCount = session.ruleResults.filter((r) => r.passed).length;
        return (
          <button
            key={session.id}
            type="button"
            onClick={() => onSelect(session)}
            className="flex items-center justify-between rounded-xl border border-border bg-surface px-4 py-3 text-left active:opacity-80"
          >
            <div>
              <p className="text-sm font-semibold text-foreground">
                {parseLocalDate(session.date).toLocaleDateString(undefined, {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </p>
              <p className="mt-0.5 text-xs text-muted">
                {passedCount}/{session.ruleResults.length} rules followed
              </p>
            </div>
            <span
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                session.allPassed
                  ? "bg-accent-green/15 text-accent-green"
                  : "bg-accent-red/15 text-accent-red"
              }`}
            >
              {session.allPassed ? (
                <Check size={15} strokeWidth={3} />
              ) : (
                <X size={15} strokeWidth={3} />
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}
