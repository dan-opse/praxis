"use client";

import { useCallback, useMemo } from "react";
import { canLogSession } from "@/lib/marketHours";
import type { Performance, Rule, RuleResult, Session } from "@/lib/types";

type LogSession = (
  ruleResults: RuleResult[],
  options?: { performance?: Performance; date?: string }
) => Promise<Session | undefined>;

export function useDayLog(
  rules: Rule[],
  sessions: Session[],
  logSession: LogSession,
  date: string
) {
  const session = useMemo(
    () => sessions.find((s) => s.date === date) ?? null,
    [sessions, date]
  );

  const logPermission = useMemo(() => canLogSession(date), [date]);
  const canLog = logPermission.allowed;

  const checked = useMemo(() => {
    const state: Record<string, boolean> = {};
    for (const rule of rules) {
      const result = session?.ruleResults.find((r) => r.ruleId === rule.id);
      state[rule.id] = result?.passed ?? false;
    }
    return state;
  }, [rules, session]);

  const saveFromState = useCallback(
    async (
      state: Record<string, boolean>,
      performance: Performance | undefined
    ) => {
      if (!canLogSession(date).allowed) return;
      const ruleResults = rules.map((rule) => ({
        ruleId: rule.id,
        passed: !!state[rule.id],
      }));
      await logSession(ruleResults, { performance, date });
    },
    [rules, logSession, date]
  );

  const handleToggleRule = useCallback(
    async (ruleId: string) => {
      if (!canLog) return;
      const next = { ...checked, [ruleId]: !checked[ruleId] };
      await saveFromState(next, session?.performance);
    },
    [canLog, checked, session?.performance, saveFromState]
  );

  const handleYes = useCallback(async () => {
    if (!canLog) return;
    const allTrue = Object.fromEntries(rules.map((rule) => [rule.id, true]));
    await saveFromState(allTrue, session?.performance);
  }, [canLog, rules, session?.performance, saveFromState]);

  const handleNo = useCallback(async () => {
    if (!canLog) return;
    const allFalse = Object.fromEntries(rules.map((rule) => [rule.id, false]));
    await saveFromState(allFalse, session?.performance);
  }, [canLog, rules, session?.performance, saveFromState]);

  const handlePerformance = useCallback(
    async (performance: Performance) => {
      if (!canLog) return;
      const next =
        session?.performance === performance ? undefined : performance;
      await saveFromState(checked, next);
    },
    [canLog, checked, session?.performance, saveFromState]
  );

  return {
    session,
    checked,
    hasSession: session !== null,
    canLog,
    logReason: logPermission.reason,
    handleToggleRule,
    handleYes,
    handleNo,
    handlePerformance,
  };
}
