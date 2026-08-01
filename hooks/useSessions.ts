"use client";

import { useCallback, useEffect, useState } from "react";
import { listSessionsForRuleSet, putSession } from "@/lib/db";
import { canLogSession, latestLoggableDate } from "@/lib/marketHours";
import type { Performance, RuleResult, Session } from "@/lib/types";

function newId(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

const sessionsCache = new Map<string, Session[]>();

export function useSessions(ruleSetId: string | null, ruleSetName?: string) {
  const cachedSessions = ruleSetId ? sessionsCache.get(ruleSetId) : undefined;
  const [sessions, setSessions] = useState<Session[]>(cachedSessions ?? []);
  const [loading, setLoading] = useState(
    ruleSetId ? cachedSessions === undefined : false
  );

  const refresh = useCallback(async () => {
    if (!ruleSetId) {
      setSessions([]);
      setLoading(false);
      return;
    }
    const hasCache = sessionsCache.has(ruleSetId);
    if (!hasCache) {
      setLoading(true);
    }
    const list = await listSessionsForRuleSet(ruleSetId);
    sessionsCache.set(ruleSetId, list);
    setSessions(list);
    setLoading(false);
  }, [ruleSetId]);

  useEffect(() => {
    // Initial load from IndexedDB, an external system outside React's state.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refresh();
  }, [refresh]);

  const todaysSession =
    sessions.find((s) => s.date === latestLoggableDate()) ?? null;

  const logSession = useCallback(
    async (
      ruleResults: RuleResult[],
      options?: { performance?: Performance; date?: string }
    ) => {
      if (!ruleSetId) return;
      const date = options?.date ?? latestLoggableDate();
      if (!canLogSession(date).allowed) return;
      const existing = sessions.find((s) => s.date === date);
      const allPassed =
        ruleResults.length > 0 && ruleResults.every((r) => r.passed);

      const session: Session = {
        id: existing?.id ?? newId(),
        ruleSetId,
        ruleSetName: ruleSetName ?? existing?.ruleSetName ?? "",
        date,
        timestamp: new Date().toISOString(),
        ruleResults,
        allPassed,
        performance: options?.performance ?? existing?.performance,
      };

      await putSession(session);
      await refresh();
      return session;
    },
    [ruleSetId, ruleSetName, sessions, refresh]
  );

  const setPerformance = useCallback(
    async (performance: Performance | undefined) => {
      if (!todaysSession) return;
      await putSession({ ...todaysSession, performance });
      await refresh();
    },
    [todaysSession, refresh]
  );

  return {
    sessions,
    todaysSession,
    loading,
    logSession,
    setPerformance,
    refresh,
  };
}
