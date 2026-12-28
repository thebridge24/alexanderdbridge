export type YearFilter = string | "all";

/** The years that have at least one devotional, newest first, e.g. ["2027", "2026"]. */
export function getDevotionalYears(devotionals: { dateString?: string }[]): string[] {
  const years = new Set<string>();
  devotionals.forEach((item) => {
    const year = item.dateString?.slice(0, 4);
    if (year && /^\d{4}$/.test(year)) years.add(year);
  });
  return Array.from(years).sort().reverse();
}

/** The current year when it has entries, otherwise everything. */
export function pickDefaultYear(years: string[], currentYear: number): YearFilter {
  return years.includes(String(currentYear)) ? String(currentYear) : "all";
}
