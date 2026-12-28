import assert from "node:assert/strict";
import { test } from "node:test";
import { countDaysByYear } from "../lib/utils/streak";
import { getLeaderboardPeriods, scoreFor } from "../lib/utils/leaderboard";

test("countDaysByYear splits completed days by calendar year", () => {
  assert.deepEqual(countDaysByYear(["2026-12-30", "2026-12-31", "2027-01-01"]), { "2026": 2, "2027": 1 });
  assert.deepEqual(countDaysByYear([]), {});
});

test("scoreFor ranks by the chosen year, or by the all-time total", () => {
  const user = { highestStreak: 213, daysByYear: { "2026": 210, "2027": 3 } };
  assert.equal(scoreFor(user, 2027), 3);
  assert.equal(scoreFor(user, 2026), 210);
  assert.equal(scoreFor(user, 2028), 0);
  assert.equal(scoreFor(user, "all"), 213);
  assert.equal(scoreFor({}, 2027), 0);
});

test("getLeaderboardPeriods lists the current year first, earlier years, then All Time", () => {
  const users = [{ daysByYear: { "2026": 5 } }, { daysByYear: { "2025": 1 } }, {}];
  assert.deepEqual(getLeaderboardPeriods(users, 2027), [2027, 2026, 2025, "all"]);
  assert.deepEqual(getLeaderboardPeriods([], 2027), [2027, "all"]);
});

import { getDevotionalYears, pickDefaultYear } from "../lib/utils/devotionalYears";

test("devotional years are listed newest first and default to the current year", () => {
  const years = getDevotionalYears([
    { dateString: "2026-12-31" },
    { dateString: "2027-01-01" },
    { dateString: "2026-01-05" },
    { dateString: "bad" },
    {},
  ]);
  assert.deepEqual(years, ["2027", "2026"]);
  assert.equal(pickDefaultYear(years, 2027), "2027");
  assert.equal(pickDefaultYear(years, 2028), "all");
});
