const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Converts a YYYY-MM-DD calendar string into a UTC midnight Date object
 * so PostgreSQL `@db.Date` columns never suffer IST (+05:30) off-by-one shifts.
 */
export function parseUtcDate(dateStr: string): Date {
  if (!DATE_REGEX.test(dateStr)) {
    throw new Error(`Invalid YYYY-MM-DD date: ${dateStr}`);
  }
  const [year, month, day] = dateStr.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

/**
 * Formats a Date (UTC) as YYYY-MM-DD.
 */
export function formatUtcDate(date: Date): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Returns today's calendar date in IST (Asia/Kolkata, +05:30) as YYYY-MM-DD.
 */
export function getTodayIstDateString(now: Date = new Date()): string {
  const istOffsetMs = 5.5 * 60 * 60 * 1000;
  const istDate = new Date(now.getTime() + istOffsetMs);
  return formatUtcDate(istDate);
}

/**
 * Shifts a YYYY-MM-DD string by deltaDays in UTC.
 */
export function shiftUtcDateString(dateStr: string, deltaDays: number): string {
  const date = parseUtcDate(dateStr);
  date.setUTCDate(date.getUTCDate() + deltaDays);
  return formatUtcDate(date);
}

/**
 * Formats a UTC Date as short label like "Dec 13".
 */
export function formatShortUtcLabel(date: Date): string {
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  return `${months[date.getUTCMonth()]} ${date.getUTCDate()}`;
}
