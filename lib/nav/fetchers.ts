import { fetchConversations } from "@/app/devotional/chats/api/conversations";
import { fetchMessageRequests } from "@/app/devotional/chats/api/requests";
import { hasUnreadChat, localDateKey } from "@/lib/nav/badges";

const CHAT_TIMEOUT_MS = 10_000;

function authHeaders(token: string): HeadersInit {
  return { Authorization: `Bearer ${token}` };
}

/** True when there are unread messages or a pending message request. Fails quietly to false. */
export async function fetchHasUnreadChat(token: string, userId: string): Promise<boolean> {
  try {
    const signal = AbortSignal.timeout(CHAT_TIMEOUT_MS);
    const [conversations, requests] = await Promise.all([
      fetchConversations(token, signal),
      fetchMessageRequests(token, signal),
    ]);
    return hasUnreadChat(conversations, requests, userId);
  } catch {
    return false;
  }
}

/** Whether today's devotional is completed. null means we could not tell. */
export async function fetchReadToday(token: string): Promise<boolean | null> {
  try {
    const today = localDateKey();
    const res = await fetch(`/api/streaks?today=${today}`, {
      headers: authHeaders(token),
      cache: "no-store",
    });
    if (!res.ok) return null;

    const { found, completedDevotionals } = await res.json();
    if (!found) return false;
    return Array.isArray(completedDevotionals) && completedDevotionals.includes(today);
  } catch {
    return null;
  }
}

/** True when the user never subscribed or their support has expired. */
export async function fetchNeedsSubscription(token: string): Promise<boolean> {
  try {
    const res = await fetch("/api/users/me/subscription-status", {
      headers: authHeaders(token),
      cache: "no-store",
    });
    if (!res.ok) return false;

    const { state } = await res.json();
    return state === "none" || state === "expired";
  } catch {
    return false;
  }
}
