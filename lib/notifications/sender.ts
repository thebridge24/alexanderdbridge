import { createSupabaseAdmin } from "@/lib/supabase/server";
import {
  BEAMS_BROADCAST_INTEREST,
  buildWebPush,
  getPusherBeams,
  getPusherChannels,
  userChannelName,
} from "@/lib/pusher/server";

export type NotificationType =
  | "like"
  | "reply"
  | "comment"
  | "mention"
  | "follow"
  | "reminder"
  | "streak"
  | "milestone"
  | "message"
  | "admin";

export interface SendNotificationOptions {
  userId: string;
  type: NotificationType;
  title: string;
  body: string;
  link?: string;
  dedupeKey?: string;
  avatarUrl?: string | null;
  /** When true, also send a Pusher Beams push to every device the user registered. */
  push?: boolean;
}

export interface SendNotificationResult {
  ok: boolean;
  notificationId?: string;
  pushSent?: number;
  /** Set when a device push was requested but Pusher Beams rejected it or is not configured. */
  pushError?: string;
  skipped?: boolean;
  error?: string;
}

/**
 * Shared helper used by comment/reply/like routes, cron dispatcher, and admin push.
 * It checks user notification preferences, writes an in-app notification row (with dedupe),
 * emits it live over Pusher Channels, and when `push` is true delivers a Pusher Beams push.
 */
export async function sendNotification({
  userId,
  type,
  title,
  body,
  link,
  dedupeKey,
  avatarUrl,
  push = false,
}: SendNotificationOptions): Promise<SendNotificationResult> {
  try {
    const supabase = createSupabaseAdmin();

    // Check user's notification preferences if available
    const { data: prefs } = await supabase
      .from("notification_preferences")
      .select("reminder_enabled, likes_enabled, replies_enabled, streak_enabled")
      .eq("user_id", userId)
      .maybeSingle();

    if (prefs) {
      if (type === "like" && prefs.likes_enabled === false) {
        return { ok: true, skipped: true };
      }
      if (type === "reply" && prefs.replies_enabled === false) {
        return { ok: true, skipped: true };
      }
      if (type === "reminder" && prefs.reminder_enabled === false) {
        return { ok: true, skipped: true };
      }
      if (type === "streak" && prefs.streak_enabled === false) {
        return { ok: true, skipped: true };
      }
    }

    // Insert into notification_events (with optional dedupe key and avatar_url)
    const baseInsertPayload: Record<string, unknown> = {
      user_id: userId,
      type,
      title,
      body,
      link: link || null,
    };

    if (dedupeKey) {
      baseInsertPayload.dedupe_key = dedupeKey;
    }

    const cleanAvatarUrl = avatarUrl?.trim() || null;
    const insertPayload: Record<string, unknown> = cleanAvatarUrl
      ? { ...baseInsertPayload, avatar_url: cleanAvatarUrl }
      : baseInsertPayload;

    let { data: inserted, error: insertError } = await supabase
      .from("notification_events")
      .insert(insertPayload)
      .select("*")
      .single();

    // Graceful fallback if avatar_url column hasn't been migrated yet
    if (
      insertError &&
      cleanAvatarUrl &&
      (insertError.code === "42703" ||
        insertError.code === "PGRST204" ||
        insertError.message?.includes("avatar_url"))
    ) {
      const retry = await supabase
        .from("notification_events")
        .insert(baseInsertPayload)
        .select("*")
        .single();
      inserted = retry.data;
      insertError = retry.error;
    }

    if (insertError || !inserted) {
      // 23505 is PostgreSQL unique constraint violation (duplicate dedupe_key)
      if (insertError?.code === "23505") {
        return { ok: true, skipped: true };
      }
      return { ok: false, error: insertError?.message || "Failed to create notification" };
    }

    const notificationWithAvatar: Record<string, unknown> = {
      ...inserted,
      avatar_url: (inserted as any).avatar_url || cleanAvatarUrl,
    };

    // Live in-app delivery and device push run in parallel; neither failing should fail the call.
    const [, pushResult] = await Promise.all([
      emitInAppNotification(userId, notificationWithAvatar),
      push
        ? publishPushToUser(userId, title, body, link, type, cleanAvatarUrl)
        : Promise.resolve(null),
    ]);

    return {
      ok: true,
      notificationId: inserted.id,
      pushSent: pushResult?.ok ? 1 : 0,
      pushError: pushResult && !pushResult.ok ? pushResult.error : undefined,
    };
  } catch (err: any) {
    console.error("sendNotification failed:", err);
    return { ok: false, error: err.message || "Internal server error" };
  }
}

/** Pushes the new notification row to the user's open tabs over Pusher Channels. */
async function emitInAppNotification(userId: string, notification: Record<string, unknown>) {
  const channels = getPusherChannels();
  if (!channels) return;
  try {
    await channels.trigger(userChannelName(userId), "notification", notification);
  } catch (err) {
    console.error("Pusher Channels trigger failed:", err);
  }
}

/** Sends a Pusher Beams push to every device registered for a user, reporting why it failed if it did. */
export async function publishPushToUser(
  userId: string,
  title: string,
  body: string,
  link?: string,
  type?: string,
  avatarUrl?: string | null,
): Promise<{ ok: boolean; publishId?: string; error?: string }> {
  const beams = getPusherBeams();
  if (!beams) return { ok: false, error: "Pusher Beams is not configured" };

  try {
    const res = await beams.publishToUsers(
      [userId],
      buildWebPush(title, body, link, type, true, avatarUrl),
    );
    return { ok: true, publishId: res.publishId };
  } catch (err: any) {
    console.error(`Pusher Beams publish failed for user ${userId}:`, err);
    return { ok: false, error: err?.message || "Push publish failed" };
  }
}

/** Returns 1 when Beams accepted the publish, 0 otherwise. */
export async function sendPushToUser(
  userId: string,
  title: string,
  body: string,
  link?: string,
  type?: string,
  avatarUrl?: string | null,
): Promise<number> {
  const res = await publishPushToUser(userId, title, body, link, type, avatarUrl);
  return res.ok ? 1 : 0;
}

/** Broadcasts a push to every device subscribed to the devotional interest. */
export async function sendPushToAll(
  title: string,
  body: string,
  link?: string,
  type?: string,
): Promise<{ ok: boolean; publishId?: string; error?: string }> {
  const beams = getPusherBeams();
  if (!beams) return { ok: false, error: "Pusher Beams is not configured" };

  try {
    const res = await beams.publishToInterests(
      [BEAMS_BROADCAST_INTEREST],
      // Broadcasts don't emit a Channels event, so show the push even if the site is open
      buildWebPush(title, body, link, type, false),
    );
    return { ok: true, publishId: res.publishId };
  } catch (err: any) {
    console.error("Pusher Beams broadcast failed:", err);
    return { ok: false, error: err?.message || "Broadcast failed" };
  }
}

export async function sendTestPushToUser(userId: string): Promise<number> {
  return sendPushToUser(
    userId,
    "Test Notification",
    "Push notifications are working!",
    "/devotional",
  );
}

export async function sendTestPushToAll(): Promise<{ ok: boolean; publishId?: string; error?: string }> {
  return sendPushToAll(
    "Test Notification",
    "Push notifications are working!",
    "/devotional",
  );
}
