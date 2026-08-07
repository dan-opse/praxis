import type { Session } from "./types";
import {
  addDaysToDateString,
  parseLocalDate,
} from "./date";
import { isWeekendDate, latestLoggableDate } from "./marketHours";

export function formatDisplayDate(dateStr: string): string {
  const today = latestLoggableDate();
  let prevTrading = addDaysToDateString(today, -1);
  while (isWeekendDate(prevTrading)) {
    prevTrading = addDaysToDateString(prevTrading, -1);
  }

  if (dateStr === today) {
    return parseLocalDate(dateStr).toLocaleDateString(undefined, {
      weekday: "long",
      month: "long",
      day: "numeric",
    });
  }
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

/**
 * Same grace/weekend rules as {@link computeCurrentStreak}, but scoped to a
 * single rule: consecutive trading days ending "now" where that rule was
 * logged as passed. A day with no recorded result for the rule (missing
 * session, or the rule didn't exist yet) breaks the streak, except for the
 * latest loggable day if it simply hasn't been logged yet.
 */
export function computePerRuleStreak(
  sessions: Session[],
  ruleId: string,
  now: Date = new Date()
): number {
  const byDate = new Map(sessions.map((s) => [s.date, s]));
  let streak = 0;
  let cursor = latestLoggableDate(now);
  let isFirstDay = true;

  for (let i = 0; i < 3650; i++) {
    if (isWeekendDate(cursor)) {
      cursor = addDaysToDateString(cursor, -1);
      continue;
    }

    const result = byDate
      .get(cursor)
      ?.ruleResults.find((r) => r.ruleId === ruleId);

    if (result) {
      if (result.passed) {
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
