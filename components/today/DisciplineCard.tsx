"use client";

import { useState } from "react";
import { Check, ShieldCheck, X } from "lucide-react";
import { useSheetOverlay } from "@/hooks/useSheetOverlay";
import { useViolations } from "@/hooks/useViolations";
import { ViolationSheet } from "@/components/today/ViolationSheet";
import type { CanLogReason } from "@/lib/marketHours";
import type { Rule } from "@/lib/types";

type DisciplineCardProps = {
  rules: Rule[];
  checked: Record<string, boolean>;
  hasSession: boolean;
  onToggleRule: (ruleId: string) => void;
  onYes: () => void;
  onNo: () => void;
  disabled?: boolean;
  disabledReason?: CanLogReason;
  className?: string;
  /** Enables the violation post-mortem prompt when both are provided. */
  ruleSetId?: string | null;
  date?: string;
};

function disabledMessage(reason: CanLogReason | undefined): string {
  if (reason === "weekend") {
    return "Weekends aren't loggable days. Pick a weekday to log or edit.";
  }
  if (reason === "future") {
    return "You can't log a future trading day.";
  }
  return "Logging isn't available for this day.";
}

export function DisciplineCard({
  rules,
  checked,
  hasSession,
  onToggleRule,
  onYes,
  onNo,
  disabled = false,
  disabledReason,
  className = "mt-6",
  ruleSetId = null,
  date,
}: DisciplineCardProps) {
  const confirmedCount = rules.filter((r) => checked[r.id]).length;
  const hasRules = rules.length > 0;
  const yesSelected =
    hasSession && hasRules && rules.every((rule) => checked[rule.id]);
  const noSelected =
    hasSession && hasRules && rules.every((rule) => !checked[rule.id]);
  const inputsDisabled = disabled || !hasRules;

  const { violations, logViolation, removeViolation } =
    useViolations(ruleSetId);
  const [queue, setQueue] = useState<Rule[]>([]);
  const [completedInBatch, setCompletedInBatch] = useState(0);
  const current = queue[0] ?? null;
  const existingForCurrent = current
    ? violations.find((v) => v.ruleId === current.id && v.date === date) ??
      null
    : null;

  useSheetOverlay(current !== null);

  function enqueue(newlyBroken: Rule[]) {
    if (newlyBroken.length === 0) return;
    if (queue.length === 0) setCompletedInBatch(0);
    setQueue((q) => {
      const ids = new Set(q.map((r) => r.id));
      return [...q, ...newlyBroken.filter((r) => !ids.has(r.id))];
    });
  }

  function clearViolationsFor(ruleIds: string[]) {
    if (!date) return;
    const ids = new Set(ruleIds);
    for (const violation of violations) {
      if (violation.date === date && ids.has(violation.ruleId)) {
        removeViolation(violation.id);
      }
    }
  }

  function handleToggle(rule: Rule) {
    const wasFollowed = !!checked[rule.id];
    onToggleRule(rule.id);
    if (!date || !ruleSetId) return;
    if (wasFollowed) {
      enqueue([rule]);
    } else {
      setQueue((q) => q.filter((r) => r.id !== rule.id));
      clearViolationsFor([rule.id]);
    }
  }

  function handleYesClick() {
    const wasBroken = rules.filter((r) => !checked[r.id]);
    onYes();
    setQueue([]);
    clearViolationsFor(wasBroken.map((r) => r.id));
  }

  function handleNoClick() {
    const newlyBroken = rules.filter((r) => checked[r.id]);
    onNo();
    enqueue(newlyBroken);
  }

  function dequeue() {
    setQueue((q) => q.slice(1));
    setCompletedInBatch((n) => n + 1);
  }

  return (
    <div className={`${className} rounded-2xl border border-border bg-surface p-4`}>
      <div className="mb-3 flex items-center gap-2">
        <ShieldCheck size={16} className="text-accent-blue" />
        <span className="text-xs font-bold uppercase tracking-wide text-accent-blue">
          Discipline
        </span>
        {hasRules ? (
          <span className="ml-auto text-xs font-medium text-muted">
            {confirmedCount}/{rules.length} confirmed
          </span>
        ) : null}
      </div>

      {disabled ? (
        <p className="mb-4 rounded-xl border border-dashed border-border px-3 py-3 text-sm text-muted">
          {disabledMessage(disabledReason)}
        </p>
      ) : null}

      {hasRules ? (
        <div className="mb-4 flex flex-col gap-2">
          {rules.map((rule) => {
            const isChecked = !!checked[rule.id];
            return (
              <button
                key={rule.id}
                type="button"
                disabled={disabled}
                onClick={() => handleToggle(rule)}
                className="flex items-center gap-3 rounded-xl border border-border bg-surface-elevated px-3 py-2.5 text-left disabled:opacity-40 active:opacity-80"
              >
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 ${
                    isChecked
                      ? "border-accent-green bg-accent-green"
                      : "border-border"
                  }`}
                >
                  {isChecked ? (
                    <Check size={13} strokeWidth={3} className="text-black" />
                  ) : null}
                </span>
                <span
                  className={`text-sm ${
                    isChecked ? "text-foreground" : "text-foreground/90"
                  }`}
                >
                  {rule.text}
                </span>
              </button>
            );
          })}
        </div>
      ) : (
        <p className="mb-4 rounded-xl border border-dashed border-border px-3 py-4 text-center text-sm text-muted">
          This group has no rules yet. Add some from the Rules tab.
        </p>
      )}

      <div className="border-t border-border pt-4">
        <p className="text-base font-semibold text-foreground">
          Did you follow all your rules today?
        </p>
        <p className="mt-0.5 text-sm text-muted">
          {disabled
            ? disabledMessage(disabledReason)
            : yesSelected
              ? "Logged — your streak continues."
              : noSelected
                ? "Logged — streak resets to zero."
                : "Yes keeps your streak going. No resets it to zero."}
        </p>
        <div className="mt-3 flex gap-3">
          <button
            type="button"
            disabled={inputsDisabled}
            onClick={handleYesClick}
            className={`flex flex-1 items-center justify-center gap-2 rounded-xl border py-3 text-sm font-bold disabled:opacity-40 active:opacity-80 ${
              yesSelected
                ? "border-transparent bg-accent-green text-black"
                : "border-border bg-surface-elevated text-foreground"
            }`}
          >
            <Check size={18} strokeWidth={3} />
            Yes
          </button>
          <button
            type="button"
            disabled={inputsDisabled}
            onClick={handleNoClick}
            className={`flex flex-1 items-center justify-center gap-2 rounded-xl border py-3 text-sm font-bold disabled:opacity-40 active:opacity-80 ${
              noSelected
                ? "border-transparent bg-accent-red text-white"
                : "border-border bg-surface-elevated text-foreground"
            }`}
          >
            <X size={18} strokeWidth={3} />
            No
          </button>
        </div>
      </div>

      {current && date ? (
        <ViolationSheet
          key={current.id}
          rule={current}
          existingViolation={existingForCurrent}
          queuePosition={{
            index: completedInBatch,
            total: completedInBatch + queue.length,
          }}
          onSave={({ reasonTag, note, improvementNote }) => {
            logViolation({
              ruleId: current.id,
              date,
              reasonTag,
              note,
              improvementNote,
            });
            dequeue();
          }}
          onSkip={dequeue}
          onSkipAll={queue.length > 1 ? () => setQueue([]) : undefined}
          onDelete={
            existingForCurrent
              ? () => {
                  removeViolation(existingForCurrent.id);
                  dequeue();
                }
              : undefined
          }
        />
      ) : null}
    </div>
  );
}
