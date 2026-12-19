"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { hasUnreadChat, localDateKey } from "@/lib/nav/badges";
import { fetchConversations } from "@/app/devotional/chats/api/conversations";
import { fetchMessageRequests } from "@/app/devotional/chats/api/requests";
import { subscribeToChatRealtime } from "@/app/devotional/chats/api/realtime";

export interface NavBadges {
  chat: boolean;
  /** null while unknown / signed out */
  readToday: boolean | null;
  /** true when the user is not an active supporter (never subscribed, or expired) */
  needsSubscription: boolean;
}

const EMPTY: NavBadges = { chat: false, readToday: null, needsSubscription: false };

/** Collects everything the bottom navigation needs red dots for. */
export function useNavBadges(userId: string | null): NavBadges {
  const pathname = usePathname();
  const [badges, setBadges] = useState<NavBadges>(EMPTY);

  const refresh = useCallback(async () => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase || !userId) {
      setBadges(EMPTY);
      return;
    }
    const { data: sessionData } = await supabase.auth.getSession();
    const token = sessionData.session?.access_token;
    const authHeaders = token ? { Authorization: `Bearer ${token}` } : undefined;

    // Uses the chat backend's own API (unreadCount + message requests), not the tables
    const chatPromise = (async () => {
      if (!token) return false;
      try {
        const signal = AbortSignal.timeout(10_000);
        const [conversations, requests] = await Promise.all([
          fetchConversations(token, signal),
          fetchMessageRequests(token, signal),
        ]);
        return hasUnreadChat(conversations, requests, userId);
      } catch {
        return false;
      }
    })();

    const readPromise = (async (): Promise<boolean | null> => {
      try {
        const today = localDateKey();
        const res = await fetch(`/api/streaks?today=${today}`, { headers: authHeaders, cache: "no-store" });
        if (!res.ok) return null;
        const json = await res.json();
        if (!json.found) return false;
        return Array.isArray(json.completedDevotionals) && json.completedDevotionals.includes(today);
      } catch {
        return null;
      }
    })();

    const subPromise = (async () => {
      try {
        const res = await fetch("/api/users/me/subscription-status", { headers: authHeaders, cache: "no-store" });
        if (!res.ok) return false;
        const json = await res.json();
        return json.state === "none" || json.state === "expired";
      } catch {
        return false;
      }
    })();

    const [chat, readToday, needsSubscription] = await Promise.all([chatPromise, readPromise, subPromise]);
    setBadges({ chat, readToday, needsSubscription });
  }, [userId]);

  // Re-check on every page change, when the tab comes back, and every minute
  useEffect(() => {
    // refresh is async: state is only set after the network calls resolve
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refresh();
  }, [refresh, pathname]);

  useEffect(() => {
    if (!userId) return;
    const onVisible = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    document.addEventListener("visibilitychange", onVisible);
    const timer = window.setInterval(() => void refresh(), 60_000);

    // Live: the chat backend broadcasts new messages / requests to this user's directory channel
    const stopRealtime = subscribeToChatRealtime({
      userId,
      onMessage: () => void refresh(),
      onRequest: () => void refresh(),
      onConversation: () => void refresh(),
    });

    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      window.clearInterval(timer);
      stopRealtime();
    };
  }, [userId, refresh]);

  return badges;
}
