import { NextRequest, NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { createSupabaseAdmin } from "@/lib/supabase/server";
import { sendNotification } from "@/lib/notifications/sender";

/**
 * Called by the chat backend (bridge-chat-backend) right after it saves a message
 * (also works as a Supabase Database Webhook on INSERT of public.messages: same payload shape).
 * Notifies every other participant of the conversation (in-app + device push).
 * Secured with the CHAT_WEBHOOK_SECRET env value sent in the x-webhook-secret header.
 */
function secretMatches(received: string | null): boolean {
  const expected = process.env.CHAT_WEBHOOK_SECRET;
  if (!expected || !received) return false;
  const a = Buffer.from(received);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(request: NextRequest) {
  if (!secretMatches(request.headers.get("x-webhook-secret"))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const payload = await request.json().catch(() => null);
  const record = payload?.record;
  if (payload?.type !== "INSERT" || !record?.conversation_id || !record?.sender_id) {
    return NextResponse.json({ ok: true, skipped: true });
  }
  if (record.is_deleted) return NextResponse.json({ ok: true, skipped: true });

  const supabase = createSupabaseAdmin();

  const [{ data: participants }, { data: streakRow }, senderResult] = await Promise.all([
    supabase
      .from("conversation_participants")
      .select("user_id")
      .eq("conversation_id", record.conversation_id)
      .neq("user_id", record.sender_id),
    supabase.from("user_streaks").select("display_name,avatar_url").eq("user_id", record.sender_id).maybeSingle(),
    supabase.auth.admin.getUserById(record.sender_id),
  ]);

  const meta = senderResult.data?.user?.user_metadata ?? {};
  // Same source the chat backend uses for names and avatars: public.user_streaks
  const senderName: string = streakRow?.display_name || meta.full_name || meta.name || "Bridge Believer";
  const avatarUrl: string | null = streakRow?.avatar_url || meta.avatar_url || meta.picture || null;
  const text = typeof record.body === "string" && record.body.trim() ? record.body.trim() : "Sent you a message";
  const preview = text.length > 120 ? `${text.slice(0, 117)}...` : text;

  const results = await Promise.all(
    (participants ?? []).map((p) =>
      sendNotification({
        userId: p.user_id,
        type: "message",
        title: senderName,
        body: preview,
        link: "/devotional/chats",
        avatarUrl,
        dedupeKey: `message:${record.id}:${p.user_id}`,
        push: true,
      }),
    ),
  );

  return NextResponse.json({ ok: true, notified: results.filter((r) => r.ok && !r.skipped).length });
}
