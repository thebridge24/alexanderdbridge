import assert from "node:assert/strict";
import { test } from "node:test";
import { addMonths, getMonthCells, parseDateKey } from "../lib/dates/calendar";
import { getMonthlyGrowth, getPeriodLabel, getPeriodRange, isInPeriod } from "../lib/dates/period";
import { pickDevotional, startsNewMonth } from "../lib/dates/devotionals";

const NEW_YEAR = new Date(2027, 0, 1, 9);

test("months roll over the year in both directions", () => {
  assert.deepEqual(addMonths({ year: 2026, month: 11 }, 1), { year: 2027, month: 0 });
  assert.deepEqual(addMonths({ year: 2027, month: 0 }, -1), { year: 2026, month: 11 });
});

test("a month grid starts on Monday and has every day", () => {
  const january = getMonthCells({ year: 2027, month: 0 }); // 1 Jan 2027 is a Friday
  assert.equal(january.indexOf("2027-01-01"), 4);
  assert.equal(january.at(-1), "2027-01-31");
  assert.equal(getMonthCells({ year: 2028, month: 1 }).at(-1), "2028-02-29");
});

test("impossible dates are rejected", () => {
  assert.equal(parseDateKey("2027-02-30"), null);
  assert.equal(parseDateKey("nope"), null);
});

test("periods keep December 2026 and January 2027 apart", () => {
  const december = { kind: "month", year: 2026, month: 11 } as const;
  assert.equal(isInPeriod("2026-12-31", december), true);
  assert.equal(isInPeriod("2027-01-01", december), false);
  assert.equal(isInPeriod("2027-01-01", { kind: "year", year: 2027 }), true);
  assert.equal(isInPeriod("2026-01-01", { kind: "year", year: 2027 }), false);
  assert.equal(isInPeriod(undefined, { kind: "all" }), true);
  assert.equal(isInPeriod(undefined, december), false);
});

test("a week can span two years", () => {
  assert.deepEqual(getPeriodRange({ kind: "week" }, NEW_YEAR), { from: "2026-12-27", to: "2027-01-02" });
});

test("custom ranges include both ends and may be open", () => {
  const range = { kind: "custom", from: "2026-12-30", to: "2027-01-02" } as const;
  assert.equal(isInPeriod("2027-01-02", range), true);
  assert.equal(isInPeriod("2027-01-03", range), false);
  assert.equal(isInPeriod("2030-01-01", { kind: "custom", from: "2027-01-01", to: "" }), true);
  assert.equal(getPeriodLabel({ kind: "month", year: 2027, month: 0 }), "January 2027");
});

test("growth compares the same days of each month, across the year", () => {
  const third = new Date(2027, 0, 3, 9);
  const dates = ["2027-01-01", "2027-01-02", "2027-01-03", "2026-12-01", "2026-12-03", "2026-12-20"];
  assert.equal(getMonthlyGrowth(dates, third), 50);
  assert.equal(getMonthlyGrowth(["2027-01-01", "2026-12-20"], third), null);
  // 31 March compares with all of February
  assert.equal(getMonthlyGrowth(["2027-03-31", "2027-02-28"], new Date(2027, 2, 31)), 0);
});

test("a day without a devotional falls back to the latest published one, never a scheduled one", () => {
  const list = ["2026-12-30", "2026-12-31", "2027-01-05"].map((dateString) => ({ dateString }));
  assert.equal(pickDevotional(list, "2027-01-01", "2027-01-01")?.dateString, "2026-12-31");
  assert.equal(pickDevotional(list, "2026-12-30", "2027-01-01")?.dateString, "2026-12-30");
  assert.deepEqual(list.map((_, i) => startsNewMonth(list, i)), [true, false, true]);
});
