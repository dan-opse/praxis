"use client";

import { Check, X } from "lucide-react";
import { parseLocalDate } from "@/lib/streak";
import { useSheetOverlay } from "@/hooks/useSheetOverlay";
import type { Rule, Session } from "@/lib/types";

const PERFORMANCE_LABEL: Record<string, string> = {
  win: "Win",
  loss: "Loss",
  flat: "Flat",
};

const PERFORMANCE_CLASS: Record<string, string> = {
  win: "bg-accent-green/15 text-accent-green",
  loss: "bg-accent-red/15 text-accent-red",
  flat: "bg-muted/15 text-muted",
};

type SessionDetailSheetProps = {
  session: Session | null;
  rules: Rule[];
  onClose: () => void;
};

export function SessionDetailSheet({
  session,
  rules,
  onClose,
}: SessionDetailSheetProps) {
  useSheetOverlay(session !== null);

  if (!session) return null;

  const ruleTextById = new Map(rules.map((r) => [r.id, r.text]));
  const dateLabel = parseLocalDate(session.date).toLocaleDateString(
    undefined,
    { weekday: "long", month: "long", day: "numeric", year: "numeric" }
  );

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/70">
      <div className="w-full max-w-[480px] rounded-t-3xl border-t border-border bg-surface-elevated p-5 pb-[calc(env(safe-area-inset-bottom)+1.25rem)]">
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-border" />

        <div className="mb-1 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-foreground">
            {dateLabel}
          </h3>
          {session.performance ? (
            <span
              className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                PERFORMANCE_CLASS[session.performance]
              }`}
            >
              {PERFORMANCE_LABEL[session.performance]}
            </span>
          ) : null}
        </div>
        <p className="mb-4 text-sm text-muted">{session.ruleSetName}</p>

        <div
          className={`mb-4 rounded-xl px-4 py-2.5 text-sm font-semibold ${
            session.allPassed
              ? "bg-accent-green/10 text-accent-green"
              : "bg-accent-red/10 text-accent-red"
          }`}
        >
          {session.allPassed
            ? "All rules followed"
            : "One or more rules broken"}
        </div>

        <div className="mb-6 flex max-h-[40vh] flex-col gap-2 overflow-y-auto">
          {session.ruleResults.map((result) => (
            <div
              key={result.ruleId}
              className="flex items-center gap-3 rounded-xl border border-border bg-surface px-3 py-2.5"
            >
              <span
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md ${
                  result.passed
                    ? "bg-accent-green text-black"
                    : "bg-accent-red/20 text-accent-red"
                }`}
              >
                {result.passed ? (
                  <Check size={13} strokeWidth={3} />
                ) : (
                  <X size={13} strokeWidth={3} />
                )}
              </span>
              <span className="text-sm text-foreground">
                {ruleTextById.get(result.ruleId) ?? "Deleted rule"}
              </span>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full rounded-xl border border-border bg-surface py-3 text-sm font-semibold text-foreground active:opacity-70"
        >
          Close
        </button>
      </div>
    </div>
  );
}
