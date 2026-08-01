/** Reserved for future US futures holiday support. */
export const HOLIDAYS: string[] = [];

const ET = "America/New_York";

function parseDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1);
}

function toDateString(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function addDays(dateStr: string, days: number): string {
  const date = parseDate(dateStr);
  date.setDate(date.getDate() + days);
  return toDateString(date);
}

type EtParts = {
  year: number;
  month: number;
  day: number;
  /** 0 = Sunday … 6 = Saturday */
  weekday: number;
  hour: number;
  minute: number;
};

function getEtParts(now: Date = new Date()): EtParts {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: ET,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });

  const parts = formatter.formatToParts(now);
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? "";

  const weekdayMap: Record<string, number> = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
  };

  return {
    year: Number(get("year")),
    month: Number(get("month")),
    day: Number(get("day")),
    weekday: weekdayMap[get("weekday")] ?? 0,
    hour: Number(get("hour")),
    minute: Number(get("minute")),
  };
}

function etDateString(parts: Pick<EtParts, "year" | "month" | "day">): string {
  const m = String(parts.month).padStart(2, "0");
  const d = String(parts.day).padStart(2, "0");
  return `${parts.year}-${m}-${d}`;
}

/** Current calendar day in America/New_York. */
export function todayEtDateString(now: Date = new Date()): string {
  return etDateString(getEtParts(now));
}

/** True if the YYYY-MM-DD string falls on Saturday or Sunday. */
export function isWeekendDate(dateStr: string): boolean {
  const date = parseDate(dateStr);
  const day = date.getDay();
  return day === 0 || day === 6;
}

/**
 * True during the closed window: Saturday (all day ET) or Sunday before 6:00 PM ET.
 * Used for the informational banner only — does not gate past-weekday backfill.
 */
export function isLoggingBlockedNow(now: Date = new Date()): boolean {
  const { weekday, hour } = getEtParts(now);
  if (weekday === 6) return true; // Saturday
  if (weekday === 0) {
    // Sunday before 6:00 PM ET
    return hour < 18;
  }
  return false;
}

/**
 * The calendar date a session can be saved under "right now" (ET trading day).
 *
 * | Now (ET)              | Result          |
 * |-----------------------|-----------------|
 * | Sat (all day)         | this week's Fri |
 * | Sun before 6pm        | this week's Fri |
 * | Sun 6:00pm onward     | next Monday     |
 * | Mon–Fri               | that weekday    |
 */
export function latestLoggableDate(now: Date = new Date()): string {
  const parts = getEtParts(now);
  const today = etDateString(parts);

  if (parts.weekday === 6) {
    // Saturday → Friday
    return addDays(today, -1);
  }

  if (parts.weekday === 0) {
    // Sunday
    if (parts.hour < 18) {
      // Before 6pm → Friday
      return addDays(today, -2);
    }
    // 6:00pm onward → Monday
    return addDays(today, 1);
  }

  // Monday–Friday
  return today;
}

/**
 * Move ±N trading days, skipping Saturday and Sunday.
 * Positive days move forward; negative move backward.
 */
export function addTradingDays(dateStr: string, days: number): string {
  if (days === 0) return dateStr;

  const step = days > 0 ? 1 : -1;
  let remaining = Math.abs(days);
  let cursor = dateStr;

  while (remaining > 0) {
    cursor = addDays(cursor, step);
    if (!isWeekendDate(cursor)) {
      remaining--;
    }
  }

  return cursor;
}

export type CanLogReason = "future" | "weekend" | null;

export type CanLogResult = {
  allowed: boolean;
  reason: CanLogReason;
};

/**
 * Permission check for logging/editing a session on `date`.
 * Past weekdays are always allowed; weekend calendar dates are never loggable;
 * dates after latestLoggableDate are future.
 */
export function canLogSession(
  date: string,
  now: Date = new Date()
): CanLogResult {
  if (isWeekendDate(date)) {
    return { allowed: false, reason: "weekend" };
  }

  const latest = latestLoggableDate(now);
  if (date > latest) {
    return { allowed: false, reason: "future" };
  }

  return { allowed: true, reason: null };
}
