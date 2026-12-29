import type { SupabaseClient } from "@supabase/supabase-js";
import { fetchInBatches } from "../supabase/fetchInBatches";

export interface ComputedStreaks {
  currentStreak: number;
  bestStreak: number;
  /** Sorted YYYY-MM-DD dates the user completed a devotional. */
  completedDates: string[];
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function toDayNumber(dateStr: string): number {
  const [y, m, d] = dateStr.split("-").map(Number);
  return Math.round(Date.UTC(y, m - 1, d) / 86_400_000);
}

export function formatLocalDate(date: Date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

/** Every date the user completed, from attendance history and the completed list combined. */
export function getCompletedDates(
  attendanceHistory?: Record<string, { completed?: boolean }> | null,
  completedDevotionals?: unknown,
): string[] {
  const dates = new Set<string>();
  if (attendanceHistory && typeof attendanceHistory === "object") {
    for (const [date, record] of Object.entries(attendanceHistory)) {
      if (record?.completed && DATE_RE.test(date)) dates.add(date);
    }
  }
  if (Array.isArray(completedDevotionals)) {
    for (const date of completedDevotionals) {
      if (typeof date === "string" && DATE_RE.test(date)) dates.add(date);
    }
  }
  return Array.from(dates).sort();
}

/**
 * Single source of truth for streaks. Nothing stores a streak number: it is always counted
 * from the completed days.
 * Completed-day progress carries forward across missed days. Missing a day leaves
 * a gap in attendance, but does not erase earlier completions or earned medals.
 */
export function computeStreaks(
  attendanceHistory?: Record<string, { completed?: boolean }> | null,
  completedDevotionals?: unknown,
  today: string = formatLocalDate(),
): ComputedStreaks {
  const completedDates = getCompletedDates(attendanceHistory, completedDevotionals)
    .filter((date) => toDayNumber(date) <= toDayNumber(today));
  const progress = completedDates.length;
  return { currentStreak: progress, bestStreak: progress, completedDates };
}

/** How many completed days fall in each calendar year, e.g. { "2026": 210, "2027": 12 }. */
export function countDaysByYear(completedDates: string[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const date of completedDates) {
    const year = date.slice(0, 4);
    counts[year] = (counts[year] ?? 0) + 1;
  }
  return counts;
}

/** Current streak for many users at once (comments, visitors, likes...). */
export async function getCurrentStreaks(
  supabase: SupabaseClient,
  userIds: string[],
  today?: string,
): Promise<Map<string, number>> {
  const result = new Map<string, number>();
  const ids = Array.from(new Set(userIds.filter(Boolean)));
  if (ids.length === 0) return result;

  const rows = await fetchInBatches(ids, (batch) =>
    supabase
      .from("user_streaks")
      .select("user_id, attendance_history, completed_devotionals")
      .in("user_id", batch),
  ).catch((error) => {
    console.error("Failed to load streaks:", error);
    return [];
  });

  for (const row of rows) {
    result.set(
      row.user_id,
      computeStreaks(row.attendance_history, row.completed_devotionals, today).currentStreak,
    );
  }
  return result;
}
