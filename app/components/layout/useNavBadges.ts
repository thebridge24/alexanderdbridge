"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { subscribeToChatRealtime } from "@/app/devotional/chats/api/realtime";
import {
  fetchHasUnreadChat,
  fetchNeedsSubscription,
  fetchReadToday,
} from "@/lib/nav/fetchers";

export interface NavBadges {
  chat: boolean;
  /** null while unknown or signed out */
  readToday: boolean | null;
  /** true when the user is not an active supporter */
  needsSubscription: boolean;
}

const NO_BADGES: NavBadges = { chat: false, readToday: null, needsSubscription: false };
const POLL_INTERVAL_MS = 60_000;

async function loadBadges(userId: string): Promise<NavBadges> {
  const supabase = createSupabaseBrowserClient();
  const { data } = (await supabase?.auth.getSession()) ?? { data: null };
  const token = data?.session?.access_token;
  if (!token) return NO_BADGES;

  const [chat, readToday, needsSubscription] = await Promise.all([
    fetchHasUnreadChat(token, userId),
    fetchReadToday(token),
    fetchNeedsSubscription(token),
  ]);
  return { chat, readToday, needsSubscription };
}

/** Keeps the bottom-nav red dots fresh: on page change, tab focus, new chat events and a slow poll. */
export function useNavBadges(userId: string | null): NavBadges {
  const pathname = usePathname();
  const [badges, setBadges] = useState<NavBadges>(NO_BADGES);

  const refresh = useCallback(async () => {
    setBadges(userId ? await loadBadges(userId) : NO_BADGES);
  }, [userId]);

  useEffect(() => {
    // refresh is async: state is only set after the network calls resolve
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refresh();
  }, [refresh, pathname]);

  useEffect(() => {
    if (!userId) return;

    const refreshWhenVisible = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    document.addEventListener("visibilitychange", refreshWhenVisible);
    const timer = window.setInterval(() => void refresh(), POLL_INTERVAL_MS);
    const stopRealtime = subscribeToChatRealtime({
      userId,
      onMessage: () => void refresh(),
      onRequest: () => void refresh(),
      onConversation: () => void refresh(),
    });

    return () => {
      document.removeEventListener("visibilitychange", refreshWhenVisible);
      window.clearInterval(timer);
      stopRealtime();
    };
  }, [userId, refresh]);

  return badges;
}
