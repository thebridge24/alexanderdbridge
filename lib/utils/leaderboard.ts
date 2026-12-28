export type LeaderboardPeriod = number | "all";

interface ScoredUser {
  highestStreak?: number;
  /** Completed devotional days per calendar year, e.g. { "2027": 12 }. */
  daysByYear?: Record<string, number>;
}

/** The score a user is ranked by: days read in a year, or their all-time total. */
export function scoreFor(user: ScoredUser, period: LeaderboardPeriod): number {
  if (period === "all") return user.highestStreak || 0;
  return user.daysByYear?.[String(period)] ?? 0;
}

/** Current year first, then every earlier year anyone has activity in, then All Time. */
export function getLeaderboardPeriods(users: ScoredUser[], currentYear: number): LeaderboardPeriod[] {
  const years = new Set<number>([currentYear]);
  users.forEach((user) =>
    Object.keys(user.daysByYear ?? {}).forEach((year) => years.add(Number(year))),
  );
  return [...Array.from(years).sort((a, b) => b - a), "all"];
}
