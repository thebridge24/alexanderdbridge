import type { RealtimeChannel } from "@supabase/realtime-js";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export interface ChatRealtimeOptions {
    userId: string;
    conversationId?: string;
    onMessage?: () => void;
    onReadState?: () => void;
    onRequest?: () => void;
    onReconnect?: () => void;
    onError?: (status: string) => void;
}

export function getChatRealtimeChannelName(
    userId: string,
    conversationId?: string,
) {
    return conversationId
        ? `chat:${userId}:${conversationId}`
        : `chat:${userId}:directory`;
}

function addChangeListener(
    channel: RealtimeChannel,
    table: "messages" | "conversation_participants" | "message_requests",
    filter: string | undefined,
    callback: () => void,
) {
    const config = {
        event: "*" as const,
        schema: "public",
        table,
        ...(filter ? { filter } : {}),
    };
    channel.on("postgres_changes", config, callback);
}

export function subscribeToChatRealtime({
    userId,
    conversationId,
    onMessage,
    onReadState,
    onRequest,
    onReconnect,
    onError,
}: ChatRealtimeOptions): () => void {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return () => {};

    const channelName = getChatRealtimeChannelName(userId, conversationId);
    const channel = supabase.channel(channelName);
    const messageFilter = conversationId
        ? `conversation_id=eq.${conversationId}`
        : undefined;
    const participantFilter = conversationId
        ? `conversation_id=eq.${conversationId}`
        : undefined;

    addChangeListener(
        channel,
        "messages",
        messageFilter,
        onMessage ?? (() => {}),
    );
    addChangeListener(
        channel,
        "conversation_participants",
        participantFilter,
        onReadState ?? (() => {}),
    );

    if (!conversationId) {
        addChangeListener(
            channel,
            "message_requests",
            undefined,
            onRequest ?? (() => {}),
        );
    }

    let hasSubscribed = false;
    channel.subscribe((status) => {
        if (status === "SUBSCRIBED") {
            if (hasSubscribed) onReconnect?.();
            hasSubscribed = true;
            return;
        }
        if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
            onError?.(status);
        }
    });

    return () => {
        void supabase.removeChannel(channel);
    };
}
