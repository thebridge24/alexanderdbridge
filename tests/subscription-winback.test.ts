import { test } from "node:test";
import assert from "node:assert/strict";
import { WINBACK_DAYS, REMINDER_DAYS, dueWinbackDays } from "../lib/subscriptions/lifecycle";
import { getSubscriptionEmail } from "../lib/email/templates/subscription";

test("win-back notes are a short, increasing schedule, not a stream", () => {
  assert.deepEqual(WINBACK_DAYS, [...WINBACK_DAYS].sort((a, b) => a - b));
  assert.ok(WINBACK_DAYS.length <= 8);
  assert.ok(WINBACK_DAYS[0] >= 7, "first note waits at least a week");
});

test("nothing is due before the first win-back day", () => {
  assert.deepEqual(dueWinbackDays(0, []), []);
  assert.deepEqual(dueWinbackDays(6, []), []);
});

test("the first note is due on day 7, then not again until day 21", () => {
  assert.deepEqual(dueWinbackDays(7, []), [7]);
  assert.deepEqual(dueWinbackDays(20, [-7]), []);
  assert.deepEqual(dueWinbackDays(21, [-7]), [21]);
});

test("a cron that was off for weeks catches up with one batch, marked together", () => {
  // 50 days after the plan ended, nothing sent yet: 7, 21 and 45 are all due
  assert.deepEqual(dueWinbackDays(50, []), [7, 21, 45]);
  // after those are marked sent, nothing more is due until day 90
  assert.deepEqual(dueWinbackDays(80, [-7, -21, -45]), []);
  assert.deepEqual(dueWinbackDays(90, [-7, -21, -45]), [90]);
});

test("pre-expiry reminders and win-back marks never clash in the same list", () => {
  const sent = [...REMINDER_DAYS, -7];
  assert.deepEqual(dueWinbackDays(7, sent), []);
  assert.deepEqual(dueWinbackDays(21, sent), [21]);
});

test("the win-back email is warm, names the member, and carries no pricing", () => {
  const mail = getSubscriptionEmail("winback", {
    name: "Grace",
    planTitle: "Patron",
    expiresOn: "1 November 2026",
  });
  assert.match(mail.subject, /still part of the Bridge Daily family/);
  assert.match(mail.html, /Grace/);
  assert.match(mail.html, /Patron/);
  assert.match(mail.html, /1 November 2026/);
  assert.match(mail.html, /No pressure/);
  assert.match(mail.html, /Rejoin the Supporters/);
  assert.doesNotMatch(mail.html + mail.text, /₦|NGN|\bper month\b|\/ month/i);
  assert.match(mail.text, /badge returns the moment you renew/);
});

test("the win-back email escapes the member's name", () => {
  const mail = getSubscriptionEmail("winback", {
    name: "<script>alert(1)</script>",
    planTitle: "Reader",
    expiresOn: "1 November 2026",
  });
  assert.doesNotMatch(mail.html, /<script>alert/);
});
