import type { Session } from "./types";
import { isWeekendDate, latestLoggableDate } from "./marketHours";

export function toLocalDateString(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function parseLocalDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1);
}

export function todayLocalDateString(): string {
  return toLocalDateString(new Date());
}

export function addDaysToDateString(dateStr: string, days: number): string {
  const date = parseLocalDate(dateStr);
  date.setDate(date.getDate() + days);
  return toLocalDateString(date);
}

export function isFutureDate(dateStr: string): boolean {
  return dateStr > todayLocalDateString();
}

export function formatDisplayDate(dateStr: string): string {
  const today = latestLoggableDate();
  let prevTrading = addDaysToDateString(today, -1);
  while (isWeekendDate(prevTrading)) {
    prevTrading = addDaysToDateString(prevTrading, -1);
  }

  if (dateStr === today) return "Today";
  if (dateStr === prevTrading) return "Yesterday";

  return parseLocalDate(dateStr).toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

/**
 * Two trading days are consecutive if every calendar day between them
 * is a weekend (Sat/Sun). Same day returns true.
 */
export function areConsecutiveTradingDays(
  earlier: string,
  later: string
): boolean {
  if (earlier === later) return true;
  if (earlier > later) return false;

  let cursor = addDaysToDateString(earlier, 1);
  while (cursor < later) {
    if (!isWeekendDate(cursor)) return false;
    cursor = addDaysToDateString(cursor, 1);
  }
  return cursor === later;
}

/**
 * Consecutive trading days ending at latestLoggableDate (or the previous
 * trading day if that session isn't logged yet) where a session was logged
 * with allPassed === true. Weekends are skipped. Any missed weekday or a
 * failed session breaks the streak.
 */
export function computeCurrentStreak(
  sessions: Session[],
  now: Date = new Date()
): number {
  const byDate = new Map(sessions.map((s) => [s.date, s]));
  let streak = 0;
  let cursor = latestLoggableDate(now);
  let isFirstDay = true;

  // Safety cap to avoid infinite loops on corrupt data.
  for (let i = 0; i < 3650; i++) {
    if (isWeekendDate(cursor)) {
      cursor = addDaysToDateString(cursor, -1);
      continue;
    }

    const session = byDate.get(cursor);

    if (session) {
      if (session.allPassed) {
        streak++;
      } else {
        break;
      }
    } else if (!isFirstDay) {
      break;
    }

    isFirstDay = false;
    cursor = addDaysToDateString(cursor, -1);
  }

  return streak;
}

export function computeLongestStreak(sessions: Session[]): number {
  const passedDates = sessions
    .filter((s) => s.allPassed)
    .map((s) => s.date)
    .filter((d) => !isWeekendDate(d))
    .sort();

  let longest = 0;
  let current = 0;
  let prevDate: string | null = null;

  for (const dateStr of passedDates) {
    if (prevDate === null) {
      current = 1;
    } else if (dateStr === prevDate) {
      continue;
    } else if (areConsecutiveTradingDays(prevDate, dateStr)) {
      current++;
    } else {
      current = 1;
    }
    longest = Math.max(longest, current);
    prevDate = dateStr;
  }

  return longest;
}

export function ruleConsistency(sessions: Session[]) {
  const totalLogged = sessions.length;
  const daysFollowed = sessions.filter((s) => s.allPassed).length;
  const rate = totalLogged === 0 ? 0 : Math.round((daysFollowed / totalLogged) * 100);
  return { daysFollowed, totalLogged, rate };
}

export type BrokenRuleStat = {
  ruleId: string;
  text: string;
  brokenCount: number;
};

/**
 * Counts, across the given sessions, how many times each rule (by id) was
 * logged as not-passed. `ruleTextById` lets callers label rules even if a
 * rule was later renamed or removed from its group.
 */
export function mostBrokenRules(
  sessions: Session[],
  ruleTextById: Map<string, string>
): BrokenRuleStat[] {
  const counts = new Map<string, number>();
  for (const session of sessions) {
    for (const result of session.ruleResults) {
      if (!result.passed) {
        counts.set(result.ruleId, (counts.get(result.ruleId) ?? 0) + 1);
      }
    }
  }
  return Array.from(counts.entries())
    .map(([ruleId, brokenCount]) => ({
      ruleId,
      brokenCount,
      text: ruleTextById.get(ruleId) ?? "Deleted rule",
    }))
    .sort((a, b) => b.brokenCount - a.brokenCount);
}

export function previousMonth(
  year: number,
  month: number
): { year: number; month: number } {
  return month === 0 ? { year: year - 1, month: 11 } : { year, month: month - 1 };
}

export function sessionsInMonth(
  sessions: Session[],
  year: number,
  month: number
): Session[] {
  const prefix = `${year}-${String(month + 1).padStart(2, "0")}`;
  return sessions.filter((s) => s.date.startsWith(prefix));
}
