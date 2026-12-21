"use client";

import { useEffect, useState } from "react";
import { disableDevicePush, enableDevicePush, getPusherClient } from "@/lib/pusher/client";
import { playNotificationSound } from "@/lib/utils/sound";

export interface LiveNotification {
  id: string;
  title: string;
  body: string;
  link?: string;
  avatarUrl?: string;
}

const TOAST_DURATION_MS = 6_000;

function canPushNatively(): boolean {
  return typeof window !== "undefined" && "Notification" in window && Notification.permission === "granted";
}

/**
 * Runs on every page for a signed-in user:
 * - re-registers this device with Pusher Beams when push permission is already granted
 * - shows live notifications (sound + toast) arriving on the user's private Pusher channel
 */
export function useLiveNotifications(userId: string | null) {
  const [toast, setToast] = useState<LiveNotification | null>(null);

  // Device push registration, and unlinking when the user signs out
  useEffect(() => {
    if (!userId) {
      void disableDevicePush();
      return;
    }
    if (canPushNatively()) void enableDevicePush(userId);
  }, [userId]);

  // Live in-app delivery
  useEffect(() => {
    if (!userId) return;
    const pusher = getPusherClient();
    if (!pusher) return;

    const channel = pusher.subscribe(`private-user-${userId}`);
    const onNotification = (n: Record<string, string | undefined>) => {
      if (!n?.id) return;
      playNotificationSound();
      setToast({
        id: n.id,
        title: n.title ?? "",
        body: n.body ?? "",
        link: n.link || undefined,
        avatarUrl: n.avatar_url || n.avatarUrl || undefined,
      });
    };
    channel.bind("notification", onNotification);

    return () => {
      channel.unbind("notification", onNotification);
      pusher.unsubscribe(channel.name);
    };
  }, [userId]);

  // Auto-dismiss
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), TOAST_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [toast]);

  return { toast, dismiss: () => setToast(null) };
}
