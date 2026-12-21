import assert from "node:assert/strict";
import { test } from "node:test";
import { hasUnreadChat, localDateKey, shouldPromptToday } from "../lib/nav/badges";
import { isChatRoomPath } from "../lib/nav/routes";
import { buildMessagePreview } from "../lib/notifications/chatMessage";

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

test("message preview: fallback, trimming and truncation", () => {
  assert.equal(buildMessagePreview(undefined), "Sent you a message");
  assert.equal(buildMessagePreview("   "), "Sent you a message");
  assert.equal(buildMessagePreview("  hello  "), "hello");
  const long = buildMessagePreview("a".repeat(300));
  assert.equal(long.length, 120);
  assert.ok(long.endsWith("..."));
});

test("isChatRoomPath is true only on a single conversation page", () => {
  assert.equal(isChatRoomPath("/devotional/chats/abc-123"), true);
  assert.equal(isChatRoomPath("/devotional/chats/direct"), false);
  assert.equal(isChatRoomPath("/devotional/chats/groups"), false);
  assert.equal(isChatRoomPath("/devotional/chats"), false);
  assert.equal(isChatRoomPath("/devotional/community"), false);
});
