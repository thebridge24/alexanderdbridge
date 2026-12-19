import assert from "node:assert/strict";
import { test } from "node:test";
import { hasUnreadChat, localDateKey, shouldPromptToday } from "../lib/nav/badges";

test("unread chat: unread messages or a pending request aimed at me", () => {
  assert.equal(hasUnreadChat([{ unreadCount: 0 }], [], "me"), false);
  assert.equal(hasUnreadChat([{ unreadCount: 0 }, { unreadCount: 3 }], [], "me"), true);
  assert.equal(hasUnreadChat([], [{ targetId: "me", status: "pending" }], "me"), true);
  assert.equal(hasUnreadChat([], [{ targetId: "me", status: "accepted" }], "me"), false);
  assert.equal(hasUnreadChat([], [{ targetId: "them", status: "pending" }], "me"), false);
});

test("localDateKey pads month and day", () => {
  assert.equal(localDateKey(new Date(2026, 0, 5)), "2026-01-05");
});

test("read-today prompt only for signed-in, unread, not yet prompted, off the devotional page", () => {
  const base = { signedIn: true, readToday: false, promptedToday: false, onDevotionalPage: false };
  assert.equal(shouldPromptToday(base), true);
  assert.equal(shouldPromptToday({ ...base, signedIn: false }), false);
  assert.equal(shouldPromptToday({ ...base, readToday: true }), false);
  assert.equal(shouldPromptToday({ ...base, readToday: null }), false);
  assert.equal(shouldPromptToday({ ...base, promptedToday: true }), false);
  assert.equal(shouldPromptToday({ ...base, onDevotionalPage: true }), false);
});
