"use client";

import { useCallback, useEffect, useState } from "react";
import {
  deleteRuleSet as dbDeleteRuleSet,
  getAppState,
  listRuleSets,
  putRuleSet,
  setActiveRuleSetId as dbSetActiveRuleSetId,
} from "@/lib/db";
import type { Rule, RuleSet } from "@/lib/types";

function newId(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

type RuleSetsCache = {
  loaded: boolean;
  ruleSets: RuleSet[];
  activeRuleSetId: string | null;
};

const ruleSetsCache: RuleSetsCache = {
  loaded: false,
  ruleSets: [],
  activeRuleSetId: null,
};

const listeners = new Set<() => void>();

function notifyRuleSetsListeners() {
  listeners.forEach((listener) => listener());
}

function subscribeRuleSets(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useRuleSets() {
  const [ruleSets, setRuleSets] = useState<RuleSet[]>(ruleSetsCache.ruleSets);
  const [activeRuleSetId, setActiveRuleSetIdState] = useState<string | null>(
    ruleSetsCache.activeRuleSetId
  );
  const [loading, setLoading] = useState(!ruleSetsCache.loaded);

  const syncFromCache = useCallback(() => {
    setRuleSets(ruleSetsCache.ruleSets);
    setActiveRuleSetIdState(ruleSetsCache.activeRuleSetId);
    setLoading(!ruleSetsCache.loaded);
  }, []);

  useEffect(() => subscribeRuleSets(syncFromCache), [syncFromCache]);

  const refresh = useCallback(async () => {
    const [sets, appState] = await Promise.all([listRuleSets(), getAppState()]);

    let nextActiveId = appState.activeRuleSetId;
    const stillExists = sets.some((s) => s.id === nextActiveId);
    if (!stillExists) {
      nextActiveId = sets[0]?.id ?? null;
      if (nextActiveId !== appState.activeRuleSetId) {
        await dbSetActiveRuleSetId(nextActiveId);
      }
    }
    ruleSetsCache.loaded = true;
    ruleSetsCache.ruleSets = sets;
    ruleSetsCache.activeRuleSetId = nextActiveId;
    notifyRuleSetsListeners();
  }, []);

  useEffect(() => {
    // Initial load from IndexedDB, an external system outside React's state.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refresh();
  }, [refresh]);

  const setActiveRuleSetId = useCallback(async (id: string | null) => {
    await dbSetActiveRuleSetId(id);
    ruleSetsCache.activeRuleSetId = id;
    notifyRuleSetsListeners();
  }, []);

  const createRuleSet = useCallback(
    async (name: string) => {
      const now = new Date().toISOString();
      const ruleSet: RuleSet = {
        id: newId(),
        name: name.trim(),
        rules: [],
        createdAt: now,
        updatedAt: now,
      };
      await putRuleSet(ruleSet);
      await refresh();
      await setActiveRuleSetId(ruleSet.id);
      return ruleSet;
    },
    [refresh, setActiveRuleSetId]
  );

  const createRuleSetWithRules = useCallback(
    async (name: string, ruleTexts: string[]) => {
      const now = new Date().toISOString();
      const ruleSet: RuleSet = {
        id: newId(),
        name: name.trim(),
        rules: ruleTexts.map((text, order) => ({
          id: newId(),
          text: text.trim(),
          order,
        })),
        createdAt: now,
        updatedAt: now,
      };
      await putRuleSet(ruleSet);
      await refresh();
      await setActiveRuleSetId(ruleSet.id);
      return ruleSet;
    },
    [refresh, setActiveRuleSetId]
  );

  const renameRuleSet = useCallback(
    async (id: string, name: string) => {
      const ruleSet = ruleSets.find((r) => r.id === id);
      if (!ruleSet) return;
      await putRuleSet({
        ...ruleSet,
        name: name.trim(),
        updatedAt: new Date().toISOString(),
      });
      await refresh();
    },
    [ruleSets, refresh]
  );

  const removeRuleSet = useCallback(
    async (id: string) => {
      await dbDeleteRuleSet(id);
      await refresh();
    },
    [refresh]
  );

  const saveRules = useCallback(
    async (ruleSetId: string, rules: Rule[]) => {
      const ruleSet = ruleSets.find((r) => r.id === ruleSetId);
      if (!ruleSet) return;
      await putRuleSet({
        ...ruleSet,
        rules,
        updatedAt: new Date().toISOString(),
      });
      await refresh();
    },
    [ruleSets, refresh]
  );

  const addRule = useCallback(
    async (ruleSetId: string, text: string) => {
      const ruleSet = ruleSets.find((r) => r.id === ruleSetId);
      if (!ruleSet || !text.trim()) return;
      const rule: Rule = {
        id: newId(),
        text: text.trim(),
        order: ruleSet.rules.length,
      };
      await saveRules(ruleSetId, [...ruleSet.rules, rule]);
    },
    [ruleSets, saveRules]
  );

  const updateRule = useCallback(
    async (ruleSetId: string, ruleId: string, text: string) => {
      const ruleSet = ruleSets.find((r) => r.id === ruleSetId);
      if (!ruleSet) return;
      const rules = ruleSet.rules.map((r) =>
        r.id === ruleId ? { ...r, text: text.trim() } : r
      );
      await saveRules(ruleSetId, rules);
    },
    [ruleSets, saveRules]
  );

  const deleteRule = useCallback(
    async (ruleSetId: string, ruleId: string) => {
      const ruleSet = ruleSets.find((r) => r.id === ruleSetId);
      if (!ruleSet) return;
      const rules = ruleSet.rules
        .filter((r) => r.id !== ruleId)
        .map((r, i) => ({ ...r, order: i }));
      await saveRules(ruleSetId, rules);
    },
    [ruleSets, saveRules]
  );

  const moveRule = useCallback(
    async (ruleSetId: string, ruleId: string, direction: "up" | "down") => {
      const ruleSet = ruleSets.find((r) => r.id === ruleSetId);
      if (!ruleSet) return;
      const rules = [...ruleSet.rules].sort((a, b) => a.order - b.order);
      const index = rules.findIndex((r) => r.id === ruleId);
      const swapWith = direction === "up" ? index - 1 : index + 1;
      if (index === -1 || swapWith < 0 || swapWith >= rules.length) return;
      [rules[index], rules[swapWith]] = [rules[swapWith], rules[index]];
      const reordered = rules.map((r, i) => ({ ...r, order: i }));
      await saveRules(ruleSetId, reordered);
    },
    [ruleSets, saveRules]
  );

  const activeRuleSet = ruleSets.find((r) => r.id === activeRuleSetId) ?? null;

  return {
    ruleSets,
    activeRuleSetId,
    activeRuleSet,
    loading,
    setActiveRuleSetId,
    createRuleSet,
    createRuleSetWithRules,
    renameRuleSet,
    removeRuleSet,
    addRule,
    updateRule,
    deleteRule,
    moveRule,
    refresh,
  };
}
