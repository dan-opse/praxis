"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  CalendarClock,
  Flame,
  BarChart3,
  NotebookPen,
} from "lucide-react";
import { useRuleSets } from "@/hooks/useRuleSets";
import { useSessions } from "@/hooks/useSessions";
import { useStreak } from "@/hooks/useStreak";
import { PageHeader } from "@/components/layout/PageHeader";
import { RuleSetSelector } from "@/components/today/RuleSetSelector";
import { ConsistencyCard } from "@/components/insights/ConsistencyCard";
import { BrokenRulesCard } from "@/components/insights/BrokenRulesCard";
import {
  computePerRuleStreak,
  previousMonth,
  ruleConsistency,
  sessionsInMonth,
} from "@/lib/streak";
import {
  ADHERENCE_WINDOWS,
  ruleAdherence,
  sessionsInWindow,
  windowLabel,
  type AdherenceWindow,
} from "@/lib/analytics";

const MONTH_LABELS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

type Mode = "month" | "all";

export default function InsightsPage() {
  const { ruleSets, activeRuleSetId, activeRuleSet, loading, setActiveRuleSetId } =
    useRuleSets();
  const { sessions } = useSessions(activeRuleSetId, activeRuleSet?.name);
  const { currentStreak, longestStreak } = useStreak(sessions);

  const now = new Date();
  const [mode, setMode] = useState<Mode>("month");
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());
  const [adherenceWindow, setAdherenceWindow] = useState<AdherenceWindow>(30);

  const scopedSessions = useMemo(() => {
    if (mode === "all") return sessions;
    return sessionsInMonth(sessions, viewYear, viewMonth);
  }, [sessions, mode, viewYear, viewMonth]);

  const consistency = useMemo(
    () => ruleConsistency(scopedSessions),
    [scopedSessions]
  );

  const comparison = useMemo(() => {
    if (mode !== "month") return null;
    const prev = previousMonth(viewYear, viewMonth);
    const prevSessions = sessionsInMonth(sessions, prev.year, prev.month);
    if (prevSessions.length === 0) return null;
    const prevConsistency = ruleConsistency(prevSessions);
    return {
      delta: consistency.rate - prevConsistency.rate,
      label: `${MONTH_LABELS[viewMonth].slice(0, 3)} ${consistency.rate}% vs ${MONTH_LABELS[prev.month].slice(0, 3)} ${prevConsistency.rate}%`,
    };
  }, [mode, sessions, viewYear, viewMonth, consistency.rate]);

  const adherenceStats = useMemo(
    () => ruleAdherence(sessions, activeRuleSet?.rules ?? [], adherenceWindow),
    [sessions, activeRuleSet, adherenceWindow]
  );

  const adherenceLogged = useMemo(
    () => sessionsInWindow(sessions, adherenceWindow).length,
    [sessions, adherenceWindow]
  );

  const streaksByRuleId = useMemo(() => {
    const map = new Map<string, number>();
    for (const rule of activeRuleSet?.rules ?? []) {
      map.set(rule.id, computePerRuleStreak(sessions, rule.id));
    }
    return map;
  }, [sessions, activeRuleSet]);

  function goToPrevMonth() {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  }

  function goToNextMonth() {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  }

  if (loading) return null;

  if (ruleSets.length === 0 || !activeRuleSet) {
    return (
      <div className="flex flex-col items-center rounded-2xl border border-dashed border-border bg-surface px-6 py-12 text-center">
        <BarChart3 size={32} className="mb-3 text-accent-blue" />
        <p className="text-base font-semibold text-foreground">
          No insights yet
        </p>
        <p className="mt-1.5 text-sm text-muted">
          Create a group and log a session to see your stats.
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
      <PageHeader
        title="Insights"
        description="See which rules you keep, which you break, and what it costs you."
      />

      <div className="mb-4 flex justify-center">
        <RuleSetSelector
          ruleSets={ruleSets}
          activeRuleSetId={activeRuleSetId}
          onChange={setActiveRuleSetId}
        />
      </div>

      <Link
        href="/report"
        className="mb-4 flex items-center gap-2.5 rounded-2xl border border-accent-blue/30 bg-accent-blue/10 px-4 py-3.5 active:opacity-80"
      >
        <CalendarClock size={18} className="shrink-0 text-accent-blue" />
        <span className="flex-1 text-sm font-semibold text-foreground">
          This week&apos;s report card
        </span>
        <ChevronRight size={16} className="text-accent-blue" />
      </Link>

      <div className="mb-4 flex rounded-full border border-border bg-surface p-1">
        {(["month", "all"] as Mode[]).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            className={`flex-1 rounded-full py-2 text-sm font-semibold transition-colors ${
              mode === m
                ? "bg-accent-blue text-white"
                : "text-muted"
            }`}
          >
            {m === "month" ? "This Month" : "All Time"}
          </button>
        ))}
      </div>

      {mode === "month" ? (
        <div className="mb-4 flex items-center justify-between px-1">
          <button
            type="button"
            onClick={goToPrevMonth}
            className="rounded-full p-1.5 text-muted active:opacity-60"
            aria-label="Previous month"
          >
            <ChevronLeft size={20} />
          </button>
          <span className="text-sm font-semibold text-foreground">
            {MONTH_LABELS[viewMonth]} {viewYear}
          </span>
          <button
            type="button"
            onClick={goToNextMonth}
            className="rounded-full p-1.5 text-muted active:opacity-60"
            aria-label="Next month"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      ) : null}

      <div className="mb-4 flex gap-3">
        <div className="flex flex-1 items-center gap-2.5 rounded-2xl border border-border bg-surface px-4 py-3">
          <Flame size={18} className="text-accent-gold" fill="currentColor" strokeWidth={0} />
          <div>
            <p className="text-lg font-bold text-foreground">{currentStreak}</p>
            <p className="text-xs text-muted">Current streak</p>
          </div>
        </div>
        <div className="flex flex-1 items-center gap-2.5 rounded-2xl border border-border bg-surface px-4 py-3">
          <BarChart3 size={18} className="text-accent-blue" />
          <div>
            <p className="text-lg font-bold text-foreground">{longestStreak}</p>
            <p className="text-xs text-muted">Longest streak</p>
          </div>
        </div>
      </div>

      <ConsistencyCard
        daysFollowed={consistency.daysFollowed}
        totalLogged={consistency.totalLogged}
        rate={consistency.rate}
        comparisonLabel={comparison?.label}
        delta={comparison?.delta}
      />

      <p className="mb-2 mt-6 text-xs font-semibold uppercase tracking-wide text-muted">
        Rolling window
      </p>
      <div className="flex rounded-full border border-border bg-surface p-1">
        {ADHERENCE_WINDOWS.map((w) => (
          <button
            key={w.value}
            type="button"
            onClick={() => setAdherenceWindow(w.value)}
            className={`flex-1 rounded-full py-1.5 text-xs font-semibold transition-colors ${
              adherenceWindow === w.value
                ? "bg-accent-blue text-white"
                : "text-muted"
            }`}
          >
            {w.label}
          </button>
        ))}
      </div>

      <BrokenRulesCard
        stats={adherenceStats}
        windowLabel={windowLabel(adherenceWindow)}
        totalLogged={adherenceLogged}
        streaksByRuleId={streaksByRuleId}
      />

      <Link
        href="/log"
        className="mt-4 flex items-center justify-center gap-2 rounded-2xl border border-dashed border-border py-3 text-sm font-semibold text-accent-blue active:opacity-70"
      >
        <NotebookPen size={16} />
        View violation log
      </Link>
    </div>
  );
}
