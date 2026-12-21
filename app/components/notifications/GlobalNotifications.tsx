"use client";

import { NotificationToast } from "./NotificationToast";
import { useLiveNotifications } from "./useLiveNotifications";

/** Mounted once in the root layout so notifications work on every page, not only where the header is. */
export default function GlobalNotifications({ userId }: { userId: string | null }) {
  const { toast, dismiss } = useLiveNotifications(userId);
  return <NotificationToast notification={toast} onDismiss={dismiss} />;
}
