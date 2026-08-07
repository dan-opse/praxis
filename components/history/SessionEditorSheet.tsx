"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { DayNavigator } from "@/components/today/DayNavigator";
import { DisciplineCard } from "@/components/today/DisciplineCard";
import { PerformanceCard } from "@/components/today/PerformanceCard";
import { useDayLog } from "@/hooks/useDayLog";
import { useSheetOverlay } from "@/hooks/useSheetOverlay";
import { prefersReducedMotion } from "@/lib/motion";
import type { Rule, Session } from "@/lib/types";

const CLOSE_MS = 280;
const OPEN_MS = 320;
const EASING = "cubic-bezier(0.32, 0.72, 0, 1)";

type LogSession = (
  ruleResults: { ruleId: string; passed: boolean }[],
  options?: { performance?: import("@/lib/types").Performance; date?: string }
) => Promise<Session | undefined>;

type SessionEditorSheetProps = {
  date: string;
  rules: Rule[];
  sessions: Session[];
  logSession: LogSession;
  onDateChange: (date: string) => void;
  onClose: () => void;
  ruleSetId?: string | null;
};

export function SessionEditorSheet({
  date,
  rules,
  sessions,
  logSession,
  onDateChange,
  onClose,
  ruleSetId = null,
}: SessionEditorSheetProps) {
  const backdropRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [closing, setClosing] = useState(false);
  const sortedRules = [...rules].sort((a, b) => a.order - b.order);
  const {
    session,
    checked,
    hasSession,
    canLog,
    logReason,
    handleToggleRule,
    handleYes,
    handleNo,
    handlePerformance,
  } = useDayLog(sortedRules, sessions, logSession, date);

  // This component is only ever mounted while its sheet should be visible.
  useSheetOverlay(true);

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

  async function handleClose() {
    if (closing) return;
    setClosing(true);

    if (!prefersReducedMotion()) {
      const animations = [
        backdropRef.current?.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: CLOSE_MS,
          easing: "ease",
          fill: "forwards",
        }),
        panelRef.current?.animate(
          [{ transform: "translateY(0)" }, { transform: "translateY(100%)" }],
          { duration: CLOSE_MS, easing: EASING, fill: "forwards" }
        ),
      ].filter(Boolean);

      await Promise.all(animations.map((a) => a!.finished.catch(() => undefined)));
    }

    onClose();
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center">
      <button
        ref={backdropRef}
        type="button"
        aria-label="Close"
        onClick={handleClose}
        className="absolute inset-0 bg-black/70"
      />

      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        className="relative flex max-h-[92vh] w-full max-w-[480px] flex-col rounded-t-3xl border-t border-border bg-surface-elevated pb-[calc(env(safe-area-inset-bottom)+1.25rem)]"
      >
        <div className="shrink-0 p-5 pb-3">
          <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-border" />
          <DayNavigator date={date} onDateChange={onDateChange} />
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-5">
          <DisciplineCard
            rules={sortedRules}
            checked={checked}
            hasSession={hasSession}
            onToggleRule={handleToggleRule}
            onYes={handleYes}
            onNo={handleNo}
            disabled={!canLog}
            disabledReason={logReason}
            className="mt-0"
            ruleSetId={ruleSetId}
            date={date}
          />
          <PerformanceCard
            value={session?.performance}
            onChange={handlePerformance}
            disabled={!hasSession || !canLog}
          />
        </div>

        <div className="shrink-0 px-5 pt-3">
          <button
            type="button"
            onClick={handleClose}
            className="w-full rounded-xl border border-border bg-surface py-3 text-sm font-semibold text-foreground active:opacity-70"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
