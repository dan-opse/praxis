"use client";

import { useMemo } from "react";
import Link from "next/link";
import { CalendarClock } from "lucide-react";
import { useRuleSets } from "@/hooks/useRuleSets";
import { useSessions } from "@/hooks/useSessions";
import { useViolations } from "@/hooks/useViolations";
import { PageHeader } from "@/components/layout/PageHeader";
import { RuleSetSelector } from "@/components/today/RuleSetSelector";
import { WeeklyReportCard } from "@/components/insights/WeeklyReportCard";
import { weeklyReport } from "@/lib/analytics";

export default function ReportPage() {
  const { ruleSets, activeRuleSetId, activeRuleSet, loading, setActiveRuleSetId } =
    useRuleSets();
  const { sessions } = useSessions(activeRuleSetId, activeRuleSet?.name);
  const { violations } = useViolations(activeRuleSetId);

  const report = useMemo(
    () => weeklyReport(sessions, violations, activeRuleSet?.rules ?? []),
    [sessions, violations, activeRuleSet]
  );

  if (loading) return null;

  if (ruleSets.length === 0 || !activeRuleSet) {
    return (
      <div className="flex flex-col items-center rounded-2xl border border-dashed border-border bg-surface px-6 py-12 text-center">
        <CalendarClock size={32} className="mb-3 text-accent-blue" />
        <p className="text-base font-semibold text-foreground">
          No report yet
        </p>
        <p className="mt-1.5 text-sm text-muted">
          Create a group and log a session to see your weekly report.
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
        title="Weekly Report"
        description="A passive recap so you don't have to dig through the log."
      />

      <div className="mb-4 flex justify-center">
        <RuleSetSelector
          ruleSets={ruleSets}
          activeRuleSetId={activeRuleSetId}
          onChange={setActiveRuleSetId}
        />
      </div>

      <WeeklyReportCard report={report} />
    </div>
  );
}
