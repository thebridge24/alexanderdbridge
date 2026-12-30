export const NEW_YEAR = 2027;

export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  /** True once the new year has started. */
  done: boolean;
}

/** Local midnight that starts the given year. */
export function newYearStart(year: number = NEW_YEAR): Date {
  return new Date(year, 0, 1, 0, 0, 0, 0);
}

/** Time left until the target, split into whole units. Never negative. */
export function getCountdownParts(now: Date, target: Date = newYearStart()): CountdownParts {
  const remaining = Math.max(0, target.getTime() - now.getTime());
  const totalSeconds = Math.floor(remaining / 1000);
  return {
    days: Math.floor(totalSeconds / 86_400),
    hours: Math.floor((totalSeconds % 86_400) / 3_600),
    minutes: Math.floor((totalSeconds % 3_600) / 60),
    seconds: totalSeconds % 60,
    done: remaining === 0,
  };
}

/** How much of the year has passed, 0 to 100, to one decimal place. */
export function getYearProgress(now: Date, year: number = NEW_YEAR - 1): number {
  const start = new Date(year, 0, 1).getTime();
  const end = new Date(year + 1, 0, 1).getTime();
  const share = (now.getTime() - start) / (end - start);
  return Math.round(Math.min(1, Math.max(0, share)) * 1000) / 10;
}
