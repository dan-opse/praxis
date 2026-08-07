import { addDaysToDateString, parseLocalDate } from "./date";
import { isWeekendDate, latestLoggableDate } from "./marketHours";
import { computeCurrentStreak } from "./streak";
import type { Rule, Session, Violation, ViolationReasonTag } from "./types";

export type AdherenceWindow = 7 | 30 | 90 | "all";

export const ADHERENCE_WINDOWS: { value: AdherenceWindow; label: string }[] = [
  { value: 7, label: "7D" },
  { value: 30, label: "30D" },
  { value: 90, label: "90D" },
  { value: "all", label: "All" },
];

export function windowLabel(window: AdherenceWindow): string {
  return window === "all" ? "All Time" : `Last ${window} Days`;
}

/** Sessions within the last `window` calendar days ending at latestLoggableDate. */
export function sessionsInWindow(
  sessions: Session[],
  window: AdherenceWindow,
  now: Date = new Date()
): Session[] {
  if (window === "all") return sessions;
  const latest = latestLoggableDate(now);
  const cutoff = addDaysToDateString(latest, -(window - 1));
  return sessions.filter((s) => s.date >= cutoff && s.date <= latest);
}

export type RuleAdherenceStat = {
  ruleId: string;
  text: string;
  followed: number;
  logged: number;
  brokenCount: number;
  /** null when the rule was never logged within the window. */
  adherencePct: number | null;
};

function tallyRuleAdherence(
  scopedSessions: Session[],
  rules: Rule[]
): RuleAdherenceStat[] {
  return rules
    .map((rule) => {
      let logged = 0;
      let followed = 0;
      for (const session of scopedSessions) {
        const result = session.ruleResults.find((r) => r.ruleId === rule.id);
        if (!result) continue;
        logged++;
        if (result.passed) followed++;
      }
      return {
        ruleId: rule.id,
        text: rule.text,
        followed,
        logged,
        brokenCount: logged - followed,
        adherencePct:
          logged === 0 ? null : Math.round((followed / logged) * 100),
      };
    })
    .sort((a, b) => {
      if (a.adherencePct === null) return b.adherencePct === null ? 0 : 1;
      if (b.adherencePct === null) return -1;
      return a.adherencePct - b.adherencePct;
    });
}

/**
 * Per-rule adherence over a rolling window, sorted worst-first. A rule only
 * counts a day as "logged" if that session actually recorded a result for
 * it, so rules added partway through the window aren't penalized for days
 * before they existed. Rules with no logged days sort last.
 */
export function ruleAdherence(
  sessions: Session[],
  rules: Rule[],
  window: AdherenceWindow,
  now: Date = new Date()
): RuleAdherenceStat[] {
  return tallyRuleAdherence(sessionsInWindow(sessions, window, now), rules);
}

/** The single worst rule with at least one broken day in the window. */
export function findWorstRule(
  stats: RuleAdherenceStat[]
): RuleAdherenceStat | null {
  return stats.find((s) => s.logged > 0 && s.brokenCount > 0) ?? null;
}

export function sessionsInRange(
  sessions: Session[],
  start: string,
  end: string
): Session[] {
  return sessions.filter((s) => s.date >= start && s.date <= end);
}

/** The Monday (YYYY-MM-DD) of the calendar week containing `dateStr`. */
export function mondayOfWeek(dateStr: string): string {
  const day = parseLocalDate(dateStr).getDay();
  const diffToMonday = day === 0 ? -6 : 1 - day;
  return addDaysToDateString(dateStr, diffToMonday);
}

export type WeeklyReport = {
  /** Monday of the current (or most recently active) trading week. */
  weekStart: string;
  /** Friday of that week, regardless of how much of it has elapsed. */
  weekEnd: string;
  /** The last trading day counted so far — today, or Friday if the week is over. */
  elapsedThrough: string;
  perfectDays: number;
  /** Trading days from Monday through `elapsedThrough`. */
  tradingDaysElapsed: number;
  weakestRule: RuleAdherenceStat | null;
  mostCommonViolationReason: { tag: ViolationReasonTag; count: number } | null;
  currentStreak: number;
};

/**
 * A snapshot of the current trading week (Monday through today, or through
 * Friday once the week is over). Missed days count as not-perfect.
 */
export function weeklyReport(
  sessions: Session[],
  violations: Violation[],
  rules: Rule[],
  now: Date = new Date()
): WeeklyReport {
  const latest = latestLoggableDate(now);
  const weekStart = mondayOfWeek(latest);
  const weekEnd = addDaysToDateString(weekStart, 4);
  const elapsedThrough = latest < weekEnd ? latest : weekEnd;

  const weekSessions = sessionsInRange(sessions, weekStart, elapsedThrough);
  const perfectDays = weekSessions.filter((s) => s.allPassed).length;

  let tradingDaysElapsed = 0;
  for (
    let cursor = weekStart;
    cursor <= elapsedThrough;
    cursor = addDaysToDateString(cursor, 1)
  ) {
    if (!isWeekendDate(cursor)) tradingDaysElapsed++;
  }

  const weakestRule = findWorstRule(tallyRuleAdherence(weekSessions, rules));

  const weekViolations = violations.filter(
    (v) => v.date >= weekStart && v.date <= elapsedThrough
  );
  const reasonCounts = new Map<ViolationReasonTag, number>();
  for (const violation of weekViolations) {
    reasonCounts.set(
      violation.reasonTag,
      (reasonCounts.get(violation.reasonTag) ?? 0) + 1
    );
  }
  let mostCommonViolationReason: WeeklyReport["mostCommonViolationReason"] =
    null;
  for (const [tag, count] of reasonCounts) {
    if (!mostCommonViolationReason || count > mostCommonViolationReason.count) {
      mostCommonViolationReason = { tag, count };
    }
  }

  return {
    weekStart,
    weekEnd,
    elapsedThrough,
    perfectDays,
    tradingDaysElapsed,
    weakestRule,
    mostCommonViolationReason,
    currentStreak: computeCurrentStreak(sessions, now),
  };
}
