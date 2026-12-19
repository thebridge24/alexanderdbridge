import type { SupabaseClient } from "@supabase/supabase-js";

const PREVIEW_MAX_LENGTH = 120;
const FALLBACK_SENDER_NAME = "Bridge Believer";

export interface SenderProfile {
  name: string;
  avatarUrl: string | null;
}

/** One-line notification text for a chat message. */
export function buildMessagePreview(body: unknown): string {
  const text = typeof body === "string" ? body.trim() : "";
  if (!text) return "Sent you a message";
  if (text.length <= PREVIEW_MAX_LENGTH) return text;
  return `${text.slice(0, PREVIEW_MAX_LENGTH - 3)}...`;
}

/**
 * Name and avatar for a sender: user_streaks first (the same source the chat backend uses),
 * then the auth profile, then a generic name.
 */
export async function loadSenderProfile(
  supabase: SupabaseClient,
  senderId: string,
): Promise<SenderProfile> {
  const [{ data: streak }, { data: authData }] = await Promise.all([
    supabase.from("user_streaks").select("display_name,avatar_url").eq("user_id", senderId).maybeSingle(),
    supabase.auth.admin.getUserById(senderId),
  ]);
  const meta = authData?.user?.user_metadata ?? {};

  return {
    name: streak?.display_name || meta.full_name || meta.name || FALLBACK_SENDER_NAME,
    avatarUrl: streak?.avatar_url || meta.avatar_url || meta.picture || null,
  };
}

/** Everyone in the conversation except the sender. */
export async function loadRecipientIds(
  supabase: SupabaseClient,
  conversationId: string,
  senderId: string,
): Promise<string[]> {
  const { data } = await supabase
    .from("conversation_participants")
    .select("user_id")
    .eq("conversation_id", conversationId)
    .neq("user_id", senderId);
  return (data ?? []).map((row) => row.user_id);
}
