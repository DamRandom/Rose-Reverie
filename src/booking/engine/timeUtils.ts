import type {
  LocalDateString,
  LocalTimeString,
  Weekday,
} from "../domain/models";

const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)$/;

export function isValidDateString(value: string): value is LocalDateString {
  const match = DATE_RE.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const probe = new Date(Date.UTC(year, month - 1, day));
  return (
    probe.getUTCFullYear() === year &&
    probe.getUTCMonth() === month - 1 &&
    probe.getUTCDate() === day
  );
}

export function isValidTimeString(value: string): value is LocalTimeString {
  return TIME_RE.test(value);
}

export function parseTimeToMinutes(time: LocalTimeString): number {
  const match = TIME_RE.exec(time);
  if (!match) {
    throw new Error(`Invalid time format: "${time}". Expected "HH:mm".`);
  }
  return Number(match[1]) * 60 + Number(match[2]);
}

export function formatMinutesToTime(totalMinutes: number): LocalTimeString {
  const clamped = Math.max(0, Math.min(23 * 60 + 59, Math.floor(totalMinutes)));
  const hours = Math.floor(clamped / 60);
  const minutes = clamped % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

export function getWeekdayForDate(date: LocalDateString): Weekday {
  const [year, month, day] = date.split("-").map(Number);
  const utcDate = new Date(Date.UTC(year, month - 1, day));
  return utcDate.getUTCDay() as Weekday;
}

export function addDaysToDate(date: LocalDateString, days: number): LocalDateString {
  const [year, month, day] = date.split("-").map(Number);
  const utcDate = new Date(Date.UTC(year, month - 1, day + days));
  const y = utcDate.getUTCFullYear();
  const m = String(utcDate.getUTCMonth() + 1).padStart(2, "0");
  const d = String(utcDate.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/**
 * Returns the local calendar date and minutes-since-midnight for `now` in `timezone`.
 */
export function getSalonLocalNow(
  now: Date,
  timezone: string
): { date: LocalDateString; minutes: number } {
  try {
    const formatter = new Intl.DateTimeFormat("en-CA", {
      timeZone: timezone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    });
    const parts = formatter.formatToParts(now);
    const get = (type: string) =>
      parts.find((p) => p.type === type)?.value ?? "00";
    const year = get("year");
    const month = get("month");
    const day = get("day");
    const hour = Number(get("hour")) % 24;
    const minute = Number(get("minute"));
    return {
      date: `${year}-${month}-${day}`,
      minutes: hour * 60 + minute,
    };
  } catch {
    // Fallback to UTC if an unsupported timezone string is supplied
    const y = now.getUTCFullYear();
    const m = String(now.getUTCMonth() + 1).padStart(2, "0");
    const d = String(now.getUTCDate()).padStart(2, "0");
    return {
      date: `${y}-${m}-${d}`,
      minutes: now.getUTCHours() * 60 + now.getUTCMinutes(),
    };
  }
}

/**
 * Converts a salon-local date + "HH:mm" time into an ISO-8601 UTC timestamp
 * approximating the given IANA timezone offset using Intl.
 */
export function localDateTimeToIso(
  date: LocalDateString,
  time: LocalTimeString,
  timezone: string
): string {
  const [year, month, day] = date.split("-").map(Number);
  const [hour, minute] = time.split(":").map(Number);
  const utcGuess = new Date(Date.UTC(year, month - 1, day, hour, minute, 0, 0));

  try {
    const inTz = getSalonLocalNow(utcGuess, timezone);
    const [tzY, tzM, tzD] = inTz.date.split("-").map(Number);
    const tzAsUtc = Date.UTC(
      tzY,
      tzM - 1,
      tzD,
      Math.floor(inTz.minutes / 60),
      inTz.minutes % 60
    );
    const offsetMs = tzAsUtc - utcGuess.getTime();
    return new Date(utcGuess.getTime() - offsetMs).toISOString();
  } catch {
    return utcGuess.toISOString();
  }
}

export function rangesOverlap(
  startA: number,
  endA: number,
  startB: number,
  endB: number
): boolean {
  return startA < endB && startB < endA;
}

export function normalizeEmail(email: string | null | undefined): string | null {
  if (!email) return null;
  const trimmed = email.trim().toLowerCase();
  return trimmed.length >= 3 ? trimmed : null;
}

export function normalizePhone(phone: string | null | undefined): string | null {
  if (!phone) return null;
  const trimmed = phone.trim();
  const hasPlus = trimmed.startsWith("+");
  const digits = trimmed.replace(/\D/g, "");
  if (digits.length < 5) return null;
  return hasPlus ? `+${digits}` : digits;
}
