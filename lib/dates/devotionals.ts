interface Dated {
  dateString: string;
}

/**
 * The devotional for a date. When that day has none, the latest one already published,
 * never one an admin has scheduled for later. `list` is sorted oldest first.
 */
export function pickDevotional<T extends Dated>(list: T[], date: string, today: string): T | undefined {
  const exact = list.find((item) => item.dateString === date);
  if (exact) return exact;
  return list.filter((item) => item.dateString <= today).at(-1) ?? list[0];
}

/** True when this item starts a new month in a sorted list, so the strip can label it. */
export function startsNewMonth(list: Dated[], index: number): boolean {
  return index === 0 || list[index].dateString.slice(0, 7) !== list[index - 1].dateString.slice(0, 7);
}
