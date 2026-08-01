"use client";

import { useState } from "react";
import Link from "next/link";
import { ListChecks } from "lucide-react";
import { useRuleSets } from "@/hooks/useRuleSets";
import { useSessions } from "@/hooks/useSessions";
import { useStreak } from "@/hooks/useStreak";
import { useDayLog } from "@/hooks/useDayLog";
import { RuleSetSelector } from "@/components/today/RuleSetSelector";
import { DayNavigator } from "@/components/today/DayNavigator";
import { StreakHero } from "@/components/today/StreakHero";
import { DisciplineCard } from "@/components/today/DisciplineCard";
import { PerformanceCard } from "@/components/today/PerformanceCard";
import { MarketStatusBanner } from "@/components/today/MarketStatusBanner";
import { latestLoggableDate } from "@/lib/marketHours";

export default function TodayPage() {
  const { ruleSets, activeRuleSetId, activeRuleSet, loading, setActiveRuleSetId } =
    useRuleSets();
  const { sessions, logSession } = useSessions(
    activeRuleSetId,
    activeRuleSet?.name
  );
  const { currentStreak } = useStreak(sessions);
  const [selectedDate, setSelectedDate] = useState(latestLoggableDate);

  const rules = activeRuleSet
    ? [...activeRuleSet.rules].sort((a, b) => a.order - b.order)
    : [];

  const {
    session: selectedSession,
    checked,
    hasSession,
    canLog,
    logReason,
    handleToggleRule,
    handleYes,
    handleNo,
    handlePerformance,
  } = useDayLog(rules, sessions, logSession, selectedDate);

  if (loading) {
    return null;
  }

  if (ruleSets.length === 0 || !activeRuleSet) {
    return (
      <div className="flex flex-col items-center rounded-2xl border border-dashed border-border bg-surface px-6 py-12 text-center">
        <ListChecks size={32} className="mb-3 text-accent-blue" />
        <p className="text-base font-semibold text-foreground">
          No group selected
        </p>
        <p className="mt-1.5 text-sm text-muted">
          Create a group to start tracking your discipline.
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
      <MarketStatusBanner />
      <DayNavigator
        date={selectedDate}
        onDateChange={setSelectedDate}
        className="mt-4"
      />
      <StreakHero streak={currentStreak} />
      <DisciplineCard
        rules={rules}
        checked={checked}
        hasSession={hasSession}
        onToggleRule={handleToggleRule}
        onYes={handleYes}
        onNo={handleNo}
        disabled={!canLog}
        disabledReason={logReason}
      />
      <PerformanceCard
        value={selectedSession?.performance}
        onChange={handlePerformance}
        disabled={!hasSession || !canLog}
      />
    </div>
  );
}
