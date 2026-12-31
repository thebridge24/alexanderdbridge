import assert from "node:assert/strict";
import { test } from "node:test";
import { msUntilNewYearIn } from "../lib/newYear/cities";
import { getCountdownParts, getYearProgress, newYearStart } from "../lib/newYear/countdown";

test("countdown splits the time left into days, hours, minutes and seconds", () => {
  const target = new Date(2027, 0, 1);
  const parts = getCountdownParts(new Date(2026, 11, 30, 20, 45, 10), target);
  assert.deepEqual(parts, { days: 1, hours: 3, minutes: 14, seconds: 50, done: false });
});

test("countdown reports done at midnight and never goes negative", () => {
  const target = newYearStart(2027);
  assert.equal(getCountdownParts(target, target).done, true);
  assert.deepEqual(getCountdownParts(new Date(2027, 0, 2), target).days, 0);
  assert.equal(getCountdownParts(new Date(2027, 0, 2), target).done, true);
});

test("year progress is 0 on 1 January and 100 at the end", () => {
  assert.equal(getYearProgress(new Date(2026, 0, 1), 2026), 0);
  assert.equal(getYearProgress(new Date(2027, 0, 1), 2026), 100);
  const midYear = getYearProgress(new Date(2026, 6, 2), 2026);
  assert.ok(midYear > 49 && midYear < 51, `got ${midYear}`);
});

test("each city reaches the new year by its own clock", () => {
  const now = new Date("2026-12-31T22:30:00Z");
  assert.equal(msUntilNewYearIn("Africa/Lagos", now), 30 * 60_000); // 23:30 in Lagos
  assert.equal(msUntilNewYearIn("Europe/London", now), 90 * 60_000);
  assert.equal(msUntilNewYearIn("Asia/Tokyo", now), 0);
});
