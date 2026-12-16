import { test } from "node:test";
import assert from "node:assert/strict";
import { classifySubscription, shouldShowNudge, SNOOZE_MS } from "../lib/subscriptions/nudge";

const NOW = Date.parse("2026-12-16T10:00:00Z");
const DAY = 24 * 60 * 60 * 1000;

test("no row means not a member", () => {
  assert.equal(classifySubscription(null, NOW), "none");
});

test("an active, unexpired paid plan is active", () => {
  assert.equal(
    classifySubscription({ plan_type: "reader", status: "active", expires_at: "2027-01-01T00:00:00Z" }, NOW),
    "active",
  );
});

test("a paid plan past its expiry date is expired, even if status still says active", () => {
  assert.equal(
    classifySubscription({ plan_type: "patron", status: "active", expires_at: "2026-12-01T00:00:00Z" }, NOW),
    "expired",
  );
});

test("a paid plan marked expired is expired", () => {
  assert.equal(classifySubscription({ plan_type: "sponsor", status: "expired", expires_at: null }, NOW), "expired");
});

test("a non-paid or pending row is not a member", () => {
  assert.equal(classifySubscription({ plan_type: "free", status: "active", expires_at: null }, NOW), "none");
  assert.equal(classifySubscription({ plan_type: "reader", status: "pending", expires_at: null }, NOW), "none");
});

test("active members never see the nudge", () => {
  assert.equal(
    shouldShowNudge({ state: "active", lastShownAt: null, now: NOW, random: 0 }),
    false,
  );
});

test("non-members see it on a random share of visits, at most every few days", () => {
  assert.equal(shouldShowNudge({ state: "none", lastShownAt: null, now: NOW, random: 0.1 }), true);
  assert.equal(shouldShowNudge({ state: "none", lastShownAt: null, now: NOW, random: 0.9 }), false);
  assert.equal(shouldShowNudge({ state: "none", lastShownAt: NOW - DAY, now: NOW, random: 0 }), false);
  assert.equal(shouldShowNudge({ state: "none", lastShownAt: NOW - 3 * DAY - 1, now: NOW, random: 0 }), true);
});

test("expired members are reminded occasionally, not daily", () => {
  assert.equal(shouldShowNudge({ state: "expired", lastShownAt: null, now: NOW, random: 0.1 }), true);
  assert.equal(shouldShowNudge({ state: "expired", lastShownAt: null, now: NOW, random: 0.9 }), false);
  assert.equal(shouldShowNudge({ state: "expired", lastShownAt: NOW - DAY, now: NOW, random: 0 }), false);
  assert.equal(shouldShowNudge({ state: "expired", lastShownAt: NOW - 3 * DAY - 1, now: NOW, random: 0 }), true);
});

test("after Later, Not now or close, nobody is shown it again for 5 days", () => {
  assert.equal(SNOOZE_MS, 5 * DAY);
  for (const state of ["none", "expired"] as const) {
    // even with a lucky random roll and a long-ago last display
    assert.equal(
      shouldShowNudge({ state, lastShownAt: NOW - 10 * DAY, dismissedAt: NOW - 4 * DAY, now: NOW, random: 0 }),
      false,
      `${state} stays quiet 4 days after dismissing`,
    );
    assert.equal(
      shouldShowNudge({ state, lastShownAt: NOW - 10 * DAY, dismissedAt: NOW - 5 * DAY - 1, now: NOW, random: 0 }),
      true,
      `${state} can return after the snooze`,
    );
  }
});

test("a dismissal does not apply to someone who never dismissed it", () => {
  assert.equal(shouldShowNudge({ state: "none", lastShownAt: null, dismissedAt: null, now: NOW, random: 0 }), true);
  assert.equal(shouldShowNudge({ state: "none", lastShownAt: null, now: NOW, random: 0 }), true);
});

test("active members stay hidden whatever the snooze says", () => {
  assert.equal(shouldShowNudge({ state: "active", lastShownAt: null, dismissedAt: NOW - 30 * DAY, now: NOW, random: 0 }), false);
});
