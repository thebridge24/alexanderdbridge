/* eslint-disable @next/next/no-img-element */
"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useRouter } from "next/navigation";
import type { LiveNotification } from "./useLiveNotifications";

const FALLBACK_AVATAR = "/devotional.png";

/** Floating banner for a live notification. Tap opens its link. */
export function NotificationToast({
  notification,
  onDismiss,
}: {
  notification: LiveNotification | null;
  onDismiss: () => void;
}) {
  const router = useRouter();

  const open = () => {
    if (notification?.link) router.push(notification.link);
    onDismiss();
  };

  return (
    <AnimatePresence>
      {notification && (
        <motion.button
          key={notification.id}
          type="button"
          onClick={open}
          initial={{ opacity: 0, y: -24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -24 }}
          className="fixed left-1/2 top-3 z-[9999999] flex w-[92vw] max-w-sm -translate-x-1/2 items-center gap-3 rounded-2xl border border-white/10 bg-neutral-900/95 p-3 text-left shadow-2xl backdrop-blur"
        >
          <img
            src={notification.avatarUrl || FALLBACK_AVATAR}
            alt=""
            className="size-10 shrink-0 rounded-full object-cover"
          />
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold text-white">{notification.title}</span>
            <span className="block truncate text-xs text-neutral-400">{notification.body}</span>
          </span>
        </motion.button>
      )}
    </AnimatePresence>
  );
}
