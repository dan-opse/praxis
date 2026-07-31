"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { CalendarDays } from "lucide-react";
import { useRuleSets } from "@/hooks/useRuleSets";
import { useSessions } from "@/hooks/useSessions";
import { PageHeader } from "@/components/layout/PageHeader";
import { RuleSetSelector } from "@/components/today/RuleSetSelector";
import { CalendarGrid } from "@/components/history/CalendarGrid";
import { SessionList } from "@/components/history/SessionList";
import { SessionDetailSheet } from "@/components/history/SessionDetailSheet";
import { sessionsInMonth } from "@/lib/streak";
import type { Session } from "@/lib/types";

export default function CalendarPage() {
  const { ruleSets, activeRuleSetId, activeRuleSet, loading, setActiveRuleSetId } =
    useRuleSets();
  const { sessions } = useSessions(activeRuleSetId, activeRuleSet?.name);

  const now = new Date();
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());
  const [selectedSession, setSelectedSession] = useState<Session | null>(null);

  const monthSessions = useMemo(
    () => sessionsInMonth(sessions, viewYear, viewMonth),
    [sessions, viewYear, viewMonth]
  );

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

  function handleSelectDate(date: string) {
    const session = sessions.find((s) => s.date === date) ?? null;
    setSelectedSession(session);
  }

  if (loading) return null;

  if (ruleSets.length === 0 || !activeRuleSet) {
    return (
      <div className="flex flex-col items-center rounded-2xl border border-dashed border-border bg-surface px-6 py-12 text-center">
        <CalendarDays size={32} className="mb-3 text-accent-blue" />
        <p className="text-base font-semibold text-foreground">
          No history yet
        </p>
        <p className="mt-1.5 text-sm text-muted">
          Create a rule set and log a session to see it here.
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
        title="Calendar"
        description="Review the days you followed your rules."
      />

      <div className="mb-5 flex justify-center">
        <RuleSetSelector
          ruleSets={ruleSets}
          activeRuleSetId={activeRuleSetId}
          onChange={setActiveRuleSetId}
        />
      </div>

      <CalendarGrid
        year={viewYear}
        month={viewMonth}
        sessions={monthSessions}
        selectedDate={selectedSession?.date ?? null}
        onSelectDate={handleSelectDate}
        onPrevMonth={goToPrevMonth}
        onNextMonth={goToNextMonth}
      />

      <p className="mb-2 mt-6 text-xs font-semibold uppercase tracking-wide text-muted">
        This month
      </p>
      <SessionList sessions={monthSessions} onSelect={setSelectedSession} />

      <SessionDetailSheet
        session={selectedSession}
        rules={activeRuleSet.rules}
        onClose={() => setSelectedSession(null)}
      />
    </div>
  );
}
