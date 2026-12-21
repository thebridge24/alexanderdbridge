/** Pure rules for the red dots on the bottom navigation. */

/** Today as YYYY-MM-DD in the device's own timezone (matches how devotional days are keyed). */
export function localDateKey(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** True when any conversation has unread messages, or a message request is waiting for this user. */
export function hasUnreadChat(
  conversations: { unreadCount: number }[],
  requests: { targetId: string; status: string }[],
  userId: string,
): boolean {
  return (
    conversations.some((c) => c.unreadCount > 0) ||
    requests.some((r) => r.targetId === userId && r.status === "pending")
  );
}

/** Whether the "read today's devotional" nudge should show. */
export function shouldPromptToday(opts: {
  signedIn: boolean;
  readToday: boolean | null;
  promptedToday: boolean;
  onDevotionalPage: boolean;
}): boolean {
  if (!opts.signedIn || opts.readToday !== false) return false;
  if (opts.promptedToday || opts.onDevotionalPage) return false;
  return true;
}
