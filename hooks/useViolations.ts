"use client";

import { useCallback, useEffect, useState } from "react";
import {
  deleteViolation as dbDeleteViolation,
  listViolationsForRuleSet,
  newId,
  putViolation,
} from "@/lib/db";
import type { Violation, ViolationReasonTag } from "@/lib/types";

const violationsCache = new Map<string, Violation[]>();

export function useViolations(ruleSetId: string | null) {
  const cached = ruleSetId ? violationsCache.get(ruleSetId) : undefined;
  const [violations, setViolations] = useState<Violation[]>(cached ?? []);
  const [loading, setLoading] = useState(
    ruleSetId ? cached === undefined : false
  );

  const refresh = useCallback(async () => {
    if (!ruleSetId) {
      setViolations([]);
      setLoading(false);
      return;
    }
    const hasCache = violationsCache.has(ruleSetId);
    if (!hasCache) {
      setLoading(true);
    }
    const list = await listViolationsForRuleSet(ruleSetId);
    violationsCache.set(ruleSetId, list);
    setViolations(list);
    setLoading(false);
  }, [ruleSetId]);

  useEffect(() => {
    // Initial load from IndexedDB, an external system outside React's state.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refresh();
  }, [refresh]);

  const logViolation = useCallback(
    async (input: {
      ruleId: string;
      date: string;
      reasonTag: ViolationReasonTag;
      note: string;
      improvementNote: string;
    }) => {
      if (!ruleSetId) return;
      const violation: Violation = {
        id: newId(),
        ruleSetId,
        ruleId: input.ruleId,
        date: input.date,
        reasonTag: input.reasonTag,
        note: input.note.trim(),
        improvementNote: input.improvementNote.trim(),
        timestamp: new Date().toISOString(),
      };
      await putViolation(violation);
      await refresh();
      return violation;
    },
    [ruleSetId, refresh]
  );

  const removeViolation = useCallback(
    async (id: string) => {
      await dbDeleteViolation(id);
      await refresh();
    },
    [refresh]
  );

  return {
    violations,
    loading,
    logViolation,
    removeViolation,
    refresh,
  };
}
