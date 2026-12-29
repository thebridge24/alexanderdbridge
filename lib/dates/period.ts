import { MONTH_NAMES, formatDateKey, parseDateKey, toDateKey, type YearMonth } from "./calendar";

/** The time span an admin screen is filtered to. */
export type Period =
  | { kind: "all" }
  | { kind: "today" }
  | { kind: "week" }
  | ({ kind: "month" } & YearMonth)
  | { kind: "year"; year: number }
  | { kind: "custom"; from: string; to: string };

/** First and last day (inclusive) as "YYYY-MM-DD". An empty string means no limit on that side. */
export function getPeriodRange(period: Period, now: Date = new Date()): { from: string; to: string } {
  switch (period.kind) {
    case "all":
      return { from: "", to: "" };
    case "today":
      return { from: toDateKey(now), to: toDateKey(now) };
    case "week": {
      // Weeks run Sunday to Saturday
      const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay());
      const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 6);
      return { from: toDateKey(start), to: toDateKey(end) };
    }
    case "month":
      return {
        from: toDateKey(new Date(period.year, period.month, 1)),
        to: toDateKey(new Date(period.year, period.month + 1, 0)),
      };
    case "year":
      return { from: `${period.year}-01-01`, to: `${period.year}-12-31` };
    case "custom":
      return { from: period.from, to: period.to };
  }
}

/** Accepts a "YYYY-MM-DD" day or a full timestamp. */
export function isInPeriod(value: string | undefined | null, period: Period, now: Date = new Date()): boolean {
  if (period.kind === "all") return true;
  if (!value) return false;

  const date = parseDateKey(value) ?? new Date(value);
  if (Number.isNaN(date.getTime())) return false;

  const key = toDateKey(date);
  const { from, to } = getPeriodRange(period, now);
  return (!from || key >= from) && (!to || key <= to);
}

export function getPeriodLabel(period: Period): string {
  switch (period.kind) {
    case "all":
      return "All time";
    case "today":
      return "Today";
    case "week":
      return "This week";
    case "month":
      return `${MONTH_NAMES[period.month]} ${period.year}`;
    case "year":
      return String(period.year);
    case "custom":
      if (period.from && period.to) return `${formatDateKey(period.from)} – ${formatDateKey(period.to)}`;
      if (period.from) return `From ${formatDateKey(period.from)}`;
      if (period.to) return `Until ${formatDateKey(period.to)}`;
      return "Custom range";
  }
}

/**
 * Percent change from last month to this month, comparing the same number of days:
 * on 3 January that is 1-3 January against 1-3 December. Null if there is nothing to compare with.
 */
export function getMonthlyGrowth(dates: (string | undefined)[], now: Date = new Date()): number | null {
  const lastMonthLength = new Date(now.getFullYear(), now.getMonth(), 0).getDate();
  const sameDay = new Date(now.getFullYear(), now.getMonth() - 1, Math.min(now.getDate(), lastMonthLength));
  const countMonthTo = (end: Date) => {
    const from = toDateKey(new Date(end.getFullYear(), end.getMonth(), 1));
    return dates.filter((date) => isInPeriod(date, { kind: "custom", from, to: toDateKey(end) })).length;
  };

  const previous = countMonthTo(sameDay);
  if (previous === 0) return null;
  return Math.round(((countMonthTo(now) - previous) / previous) * 1000) / 10;
}
