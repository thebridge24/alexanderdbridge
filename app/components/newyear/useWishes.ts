"use client";

import { useCallback, useEffect, useState } from "react";
import { addWish, WISH_CHANNEL, WISH_EVENT, type Wish } from "@/lib/newYear/wishes";
import { getPusherClient } from "@/lib/pusher/client";
import { getSessionId } from "@/lib/session";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

/** Refetch now and then, so wishes still arrive if the live connection is unavailable. */
const REFRESH_MS = 20_000;

/** The live list of wishes, and a way to send one. */
export function useWishes() {
  const [wishes, setWishes] = useState<Wish[]>([]);
  const append = useCallback((wish: Wish) => setWishes((list) => addWish(list, wish)), []);

  useEffect(() => {
    let active = true;
    const load = async () => {
      const response = await fetch("/api/new-year/wishes").catch(() => null);
      if (!response?.ok || !active) return;
      const data = (await response.json()) as { wishes: Wish[] };
      setWishes((list) => data.wishes.reduce((all, wish) => addWish(all, wish), list));
    };
    load();
    const timer = setInterval(load, REFRESH_MS);

    const pusher = getPusherClient();
    const channel = pusher?.subscribe(WISH_CHANNEL);
    channel?.bind(WISH_EVENT, append);

    return () => {
      active = false;
      clearInterval(timer);
      channel?.unbind(WISH_EVENT, append);
      pusher?.unsubscribe(WISH_CHANNEL);
    };
  }, [append]);

  /** Resolves to an error message, or null when sent. */
  const send = useCallback(
    async (body: string): Promise<string | null> => {
      const supabase = createSupabaseBrowserClient();
      const session = supabase ? (await supabase.auth.getSession()).data.session : null;
      const response = await fetch("/api/new-year/wishes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(session && { Authorization: `Bearer ${session.access_token}` }),
        },
        body: JSON.stringify({ body, deviceId: getSessionId() }),
      }).catch(() => null);

      const data = await response?.json().catch(() => null);
      if (!response?.ok) return data?.error ?? "Could not send your wish. Try again.";
      append(data.wish);
      return null;
    },
    [append],
  );

  return { wishes, send };
}
