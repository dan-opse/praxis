"use client";

import Link from "next/link";
import { ListChecks } from "lucide-react";
import { useRuleSets } from "@/hooks/useRuleSets";
import { useSessions } from "@/hooks/useSessions";
import { useStreak } from "@/hooks/useStreak";
import { RuleSetSelector } from "@/components/today/RuleSetSelector";
import { StreakHero } from "@/components/today/StreakHero";
import { MilestoneTracker } from "@/components/today/MilestoneTracker";
import { DisciplineCard } from "@/components/today/DisciplineCard";
import { PerformanceCard } from "@/components/today/PerformanceCard";
import type { Performance } from "@/lib/types";

export default function TodayPage() {
  const { ruleSets, activeRuleSetId, activeRuleSet, loading, setActiveRuleSetId } =
    useRuleSets();
  const { sessions, todaysSession, logSession } = useSessions(
    activeRuleSetId,
    activeRuleSet?.name
  );
  const { currentStreak } = useStreak(sessions);

  const rules = activeRuleSet
    ? [...activeRuleSet.rules].sort((a, b) => a.order - b.order)
    : [];

  // Derived directly from today's saved session rather than mirrored into
  // local state + an effect, so there's nothing to keep in sync.
  const checked: Record<string, boolean> = {};
  for (const rule of rules) {
    const result = todaysSession?.ruleResults.find((r) => r.ruleId === rule.id);
    checked[rule.id] = result?.passed ?? false;
  }

  async function saveFromState(
    state: Record<string, boolean>,
    performance: Performance | undefined
  ) {
    const ruleResults = rules.map((r) => ({
      ruleId: r.id,
      passed: !!state[r.id],
    }));
    await logSession(ruleResults, { performance });
  }

  async function handleToggleRule(ruleId: string) {
    const next = { ...checked, [ruleId]: !checked[ruleId] };
    await saveFromState(next, todaysSession?.performance);
  }

  async function handleYes() {
    const allTrue = Object.fromEntries(rules.map((r) => [r.id, true]));
    await saveFromState(allTrue, todaysSession?.performance);
  }

  async function handleNo() {
    const allFalse = Object.fromEntries(rules.map((r) => [r.id, false]));
    await saveFromState(allFalse, todaysSession?.performance);
  }

  async function handlePerformance(performance: Performance) {
    const next = todaysSession?.performance === performance ? undefined : performance;
    await saveFromState(checked, next);
  }

  if (loading) {
    return null;
  }

  if (ruleSets.length === 0 || !activeRuleSet) {
    return (
      <div className="flex flex-col items-center rounded-2xl border border-dashed border-border bg-surface px-6 py-12 text-center">
        <ListChecks size={32} className="mb-3 text-accent-blue" />
        <p className="text-base font-semibold text-foreground">
          No rule set selected
        </p>
        <p className="mt-1.5 text-sm text-muted">
          Create a rule set to start tracking your discipline.
        </p>
        <Link
          href="/rules"
          className="mt-5 rounded-xl bg-accent-blue px-5 py-3 text-sm font-semibold text-white active:opacity-80"
        >
          Go to Rules
        </Link>
      </div>
    );
  }

  return (
    <div>
      <RuleSetSelector
        ruleSets={ruleSets}
        activeRuleSetId={activeRuleSetId}
        onChange={setActiveRuleSetId}
      />
      <StreakHero streak={currentStreak} />
      <MilestoneTracker streak={currentStreak} />
      <DisciplineCard
        rules={rules}
        checked={checked}
        onToggleRule={handleToggleRule}
        onYes={handleYes}
        onNo={handleNo}
      />
      <PerformanceCard
        value={todaysSession?.performance}
        onChange={handlePerformance}
        disabled={!todaysSession}
      />
    </div>
  );
}
