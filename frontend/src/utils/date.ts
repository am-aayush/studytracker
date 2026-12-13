const MONTH_SHORT = [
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
] as const;

const MONTH_LONG = [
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
] as const;

const WEEKDAY_LONG = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;

const WEEKDAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

/**
 * Formats a Date object as YYYY-MM-DD using local calendar fields.
 */
export function toDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Parses a YYYY-MM-DD string into a local Date at midnight (avoids UTC off-by-one).
 */
export function parseDateString(dateStr: string): Date {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

/**
 * Returns today's date as YYYY-MM-DD.
 */
export function getTodayDateString(): string {
  return toDateString(new Date());
}

/**
 * Shifts a YYYY-MM-DD string by `deltaDays` (positive or negative).
 */
export function shiftDateString(dateStr: string, deltaDays: number): string {
  const date = parseDateString(dateStr);
  date.setDate(date.getDate() + deltaDays);
  return toDateString(date);
}

/**
 * Formats YYYY-MM-DD as "Sunday, Dec 13, 2026".
 */
export function formatDisplayDate(dateStr: string): string {
  const date = parseDateString(dateStr);
  const weekday = WEEKDAY_LONG[date.getDay()];
  const month = MONTH_SHORT[date.getMonth()];
  const day = date.getDate();
  const year = date.getFullYear();
  return `${weekday}, ${month} ${day}, ${year}`;
}

/**
 * Formats YYYY-MM-DD as "Sunday, December 13".
 */
export function formatLongWeekdayMonthDay(dateStr: string): string {
  const date = parseDateString(dateStr);
  const weekday = WEEKDAY_LONG[date.getDay()];
  const month = MONTH_LONG[date.getMonth()];
  const day = date.getDate();
  return `${weekday}, ${month} ${day}`;
}

/**
 * Formats YYYY-MM-DD as "Dec 06, 2026".
 */
export function formatShortDate(dateStr: string): string {
  const date = parseDateString(dateStr);
  const month = MONTH_SHORT[date.getMonth()];
  const day = String(date.getDate()).padStart(2, "0");
  const year = date.getFullYear();
  return `${month} ${day}, ${year}`;
}

/**
 * Returns a 7-day window ending on `endDateStr` (inclusive).
 */
export function getLast7Days(endDateStr: string): Array<{
  date: string;
  weekdayShort: string;
  dayNumber: number;
}> {
  const result: Array<{ date: string; weekdayShort: string; dayNumber: number }> = [];
  for (let offset = -6; offset <= 0; offset += 1) {
    const dateStr = shiftDateString(endDateStr, offset);
    const parsed = parseDateString(dateStr);
    result.push({
      date: dateStr,
      weekdayShort: WEEKDAY_SHORT[parsed.getDay()],
      dayNumber: parsed.getDate(),
    });
  }
  return result;
}
