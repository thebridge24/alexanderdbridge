/** Date helpers built on "YYYY-MM-DD" keys in the viewer's own timezone. */

const DATE_KEY = /^(\d{4})-(\d{2})-(\d{2})$/;

export interface YearMonth {
  year: number;
  /** 0 = January */
  month: number;
}

export const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export const WEEKDAY_LABELS = ["M", "T", "W", "T", "F", "S", "S"];

const pad = (value: number) => String(value).padStart(2, "0");

export function toDateKey(date: Date = new Date()): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Parses "YYYY-MM-DD" as a local day. `new Date("2027-01-01")` would read it as UTC. */
export function parseDateKey(key: string): Date | null {
  const match = DATE_KEY.exec(key);
  if (!match) return null;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return toDateKey(date) === key ? date : null;
}

export function toMonthKey({ year, month }: YearMonth): string {
  return `${year}-${pad(month + 1)}`;
}

export function monthOf(date: Date): YearMonth {
  return { year: date.getFullYear(), month: date.getMonth() };
}

/** Moves by whole months and rolls over the year: December 2026 + 1 is January 2027. */
export function addMonths({ year, month }: YearMonth, amount: number): YearMonth {
  return monthOf(new Date(year, month + amount, 1));
}

/** Day keys for a month laid out from Monday, with null for the blank cells before the 1st. */
export function getMonthCells({ year, month }: YearMonth): (string | null)[] {
  const blanks = (new Date(year, month, 1).getDay() + 6) % 7;
  const dayCount = new Date(year, month + 1, 0).getDate();
  return [
    ...Array.from({ length: blanks }, () => null),
    ...Array.from({ length: dayCount }, (_, i) => `${toMonthKey({ year, month })}-${pad(i + 1)}`),
  ];
}

/** "Fri, Jan 1, 2027" */
export function formatDateKey(key: string): string {
  return (
    parseDateKey(key)?.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    }) ?? ""
  );
}
