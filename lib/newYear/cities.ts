import { NEW_YEAR } from "./countdown";

export interface City {
  name: string;
  timeZone: string;
}

/** Listed roughly from the first to the last to reach midnight. */
export const CITIES: City[] = [
  { name: "Auckland", timeZone: "Pacific/Auckland" },
  { name: "Sydney", timeZone: "Australia/Sydney" },
  { name: "Tokyo", timeZone: "Asia/Tokyo" },
  { name: "Dubai", timeZone: "Asia/Dubai" },
  { name: "Nairobi", timeZone: "Africa/Nairobi" },
  { name: "Johannesburg", timeZone: "Africa/Johannesburg" },
  { name: "Lagos", timeZone: "Africa/Lagos" },
  { name: "London", timeZone: "Europe/London" },
  { name: "New York", timeZone: "America/New_York" },
  { name: "Los Angeles", timeZone: "America/Los_Angeles" },
];

/** Milliseconds until the new year starts on the clocks in that time zone. 0 once it has. */
export function msUntilNewYearIn(timeZone: string, now: Date, year: number = NEW_YEAR): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
  }).formatToParts(now);
  const get = (type: Intl.DateTimeFormatPartTypes) => Number(parts.find((part) => part.type === type)?.value);
  const wallClock = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"), get("second"));
  return Math.max(0, Date.UTC(year, 0, 1) - wallClock);
}
