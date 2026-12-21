import { NextRequest, NextResponse } from "next/server";
import { createSupabaseAdmin } from "@/lib/supabase/server";
import { sendNotification } from "@/lib/notifications/sender";
import { loadSenderProfile } from "@/lib/notifications/chatMessage";
import { isAuthorizedWebhook } from "@/lib/notifications/webhookAuth";

/**
 * Called by the chat backend right after it saves a message request.
 * Tells the person who received it: "{Name} sent you a message request".
 * Secured by the CHAT_WEBHOOK_SECRET value sent in the x-webhook-secret header.
 */
export async function POST(request: NextRequest) {
  if (!isAuthorizedWebhook(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const payload = await request.json().catch(() => null);
  const record = payload?.record;
  const isNewRequest = payload?.type === "INSERT" && record?.id && record?.requester_id && record?.target_id;
  if (!isNewRequest) return NextResponse.json({ ok: true, skipped: true });

  const requester = await loadSenderProfile(createSupabaseAdmin(), record.requester_id);

  const result = await sendNotification({
    userId: record.target_id,
    type: "message",
    title: "New Message request",
    body: `${requester.name} sent you a message request`,
    link: `/devotional/chats/${record.id}`,
    avatarUrl: requester.avatarUrl,
    dedupeKey: `message-request:${record.id}`,
    push: true,
  });

  return NextResponse.json({ ok: true, notified: result.ok && !result.skipped ? 1 : 0 });
}
