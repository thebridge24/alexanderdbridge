import { NextRequest, NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { createSupabaseAdmin } from "@/lib/supabase/server";
import { sendNotification } from "@/lib/notifications/sender";
import {
  buildMessagePreview,
  loadRecipientIds,
  loadSenderProfile,
} from "@/lib/notifications/chatMessage";

/**
 * Called by the chat backend right after it saves a message
 * (a Supabase Database Webhook on messages INSERT sends the same payload shape).
 * Notifies everyone else in the conversation, in-app and by device push.
 * Secured by the CHAT_WEBHOOK_SECRET value sent in the x-webhook-secret header.
 */
function isAuthorized(request: NextRequest): boolean {
  const expected = process.env.CHAT_WEBHOOK_SECRET;
  const received = request.headers.get("x-webhook-secret");
  if (!expected || !received) return false;

  const a = Buffer.from(received);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const payload = await request.json().catch(() => null);
  const message = payload?.record;
  const isNewMessage =
    payload?.type === "INSERT" && message?.conversation_id && message?.sender_id && !message?.is_deleted;
  if (!isNewMessage) return NextResponse.json({ ok: true, skipped: true });

  const supabase = createSupabaseAdmin();
  const [recipientIds, sender] = await Promise.all([
    loadRecipientIds(supabase, message.conversation_id, message.sender_id),
    loadSenderProfile(supabase, message.sender_id),
  ]);

  const results = await Promise.all(
    recipientIds.map((userId) =>
      sendNotification({
        userId,
        type: "message",
        title: sender.name,
        body: buildMessagePreview(message.body),
        link: "/devotional/chats",
        avatarUrl: sender.avatarUrl,
        dedupeKey: `message:${message.id}:${userId}`,
        push: true,
      }),
    ),
  );

  return NextResponse.json({ ok: true, notified: results.filter((r) => r.ok && !r.skipped).length });
}
