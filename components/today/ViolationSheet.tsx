"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { Trash2 } from "lucide-react";
import { prefersReducedMotion } from "@/lib/motion";
import { VIOLATION_REASON_TAGS } from "@/lib/types";
import type { Rule, Violation, ViolationReasonTag } from "@/lib/types";

const CLOSE_MS = 240;
const OPEN_MS = 300;
const EASING = "cubic-bezier(0.32, 0.72, 0, 1)";

type ViolationSaveInput = {
  reasonTag: ViolationReasonTag;
  note: string;
  improvementNote: string;
};

type ViolationSheetProps = {
  rule: Rule;
  existingViolation: Violation | null;
  queuePosition?: { index: number; total: number };
  onSave: (input: ViolationSaveInput) => void;
  onSkip: () => void;
  onSkipAll?: () => void;
  onDelete?: () => void;
};

export function ViolationSheet({
  rule,
  existingViolation,
  queuePosition,
  onSave,
  onSkip,
  onSkipAll,
  onDelete,
}: ViolationSheetProps) {
  const backdropRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [reasonTag, setReasonTag] = useState<ViolationReasonTag | null>(
    existingViolation?.reasonTag ?? null
  );
  const [note, setNote] = useState(existingViolation?.note ?? "");
  const [improvementNote, setImprovementNote] = useState(
    existingViolation?.improvementNote ?? ""
  );

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return;

    backdropRef.current?.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: CLOSE_MS,
      easing: "ease",
      fill: "both",
    });
    panelRef.current?.animate(
      [{ transform: "translateY(100%)" }, { transform: "translateY(0)" }],
      { duration: OPEN_MS, easing: EASING, fill: "both" }
    );
  }, []);

  function handleSave() {
    if (!reasonTag) return;
    onSave({ reasonTag, note, improvementNote });
  }

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center">
      <div ref={backdropRef} className="absolute inset-0 bg-black/70" />

      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        className="relative flex max-h-[92vh] w-full max-w-[480px] flex-col overflow-y-auto rounded-t-3xl border-t border-border bg-surface-elevated p-5 pb-[calc(env(safe-area-inset-bottom)+1.25rem)]"
      >
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-border" />

        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-accent-red">
              Rule broken
              {queuePosition && queuePosition.total > 1
                ? ` · ${queuePosition.index + 1} of ${queuePosition.total}`
                : ""}
            </p>
            <p className="mt-1 text-base font-semibold text-foreground">
              {rule.text}
            </p>
          </div>
          {existingViolation && onDelete ? (
            <button
              type="button"
              onClick={onDelete}
              aria-label="Remove this entry"
              className="shrink-0 rounded-full p-2 text-muted active:opacity-60"
            >
              <Trash2 size={16} />
            </button>
          ) : null}
        </div>

        <p className="mb-2 text-sm font-medium text-foreground">
          What was happening?
        </p>
        <div className="mb-4 flex flex-wrap gap-2">
          {VIOLATION_REASON_TAGS.map((tag) => {
            const isSelected = reasonTag === tag.value;
            return (
              <button
                key={tag.value}
                type="button"
                onClick={() => setReasonTag(tag.value)}
                className={`rounded-full border px-3.5 py-2 text-sm font-medium transition-colors ${
                  isSelected
                    ? "border-accent-blue bg-accent-blue/10 text-accent-blue"
                    : "border-border bg-surface text-foreground"
                }`}
              >
                {tag.label}
              </button>
            );
          })}
        </div>

        <label className="mb-4 block">
          <span className="mb-1.5 block text-sm font-medium text-foreground">
            Anything else? <span className="text-muted">(optional)</span>
          </span>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="What was going on…"
            rows={2}
            className="w-full resize-none rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted focus:border-accent-blue focus:outline-none"
          />
        </label>

        <label className="mb-5 block">
          <span className="mb-1.5 block text-sm font-medium text-foreground">
            Next time? <span className="text-muted">(optional)</span>
          </span>
          <textarea
            value={improvementNote}
            onChange={(e) => setImprovementNote(e.target.value)}
            placeholder="What would you do differently…"
            rows={2}
            className="w-full resize-none rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted focus:border-accent-blue focus:outline-none"
          />
        </label>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={onSkip}
            className="flex-1 rounded-xl border border-border bg-surface py-3 text-sm font-semibold text-foreground active:opacity-70"
          >
            Skip
          </button>
          <button
            type="button"
            disabled={!reasonTag}
            onClick={handleSave}
            className="flex-1 rounded-xl bg-accent-blue py-3 text-sm font-semibold text-white disabled:opacity-40 active:opacity-80"
          >
            Save
          </button>
        </div>

        {onSkipAll && queuePosition && queuePosition.total > 1 ? (
          <button
            type="button"
            onClick={onSkipAll}
            className="mt-3 text-center text-xs font-medium text-muted underline-offset-2 active:opacity-70"
          >
            Skip remaining {queuePosition.total - queuePosition.index}
          </button>
        ) : null}
      </div>
    </div>
  );
}
