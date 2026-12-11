import type { ChatApiMessage } from "../types/api";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export type ChatRealtimeKind =
    | "message"
    | "message_deleted"
    | "read"
    | "conversation"
    | "request";

export interface ChatRealtimePayload {
    kind: ChatRealtimeKind;
    conversationId?: string;
    messageId?: string;
    message?: ChatApiMessage;
    readerId?: string;
    readThroughAt?: string;
    requesterId?: string;
    targetId?: string;
    status?: "pending" | "accepted" | "rejected" | "created";
}

export interface ChatRealtimeOptions {
    userId: string;
    conversationId?: string;
    onMessage?: (payload: ChatRealtimePayload) => void;
    onMessageDeleted?: (payload: ChatRealtimePayload) => void;
    onReadState?: (payload: ChatRealtimePayload) => void;
    onConversation?: (payload: ChatRealtimePayload) => void;
    onRequest?: (payload: ChatRealtimePayload) => void;
    onReconnect?: () => void;
    onError?: (status: string, error?: Error) => void;
}

export function getChatRealtimeChannelName(
    userId: string,
    conversationId?: string,
) {
    return conversationId
        ? `chat:conversation:${conversationId}`
        : `chat:directory:${userId}`;
}

export function subscribeToChatRealtime({
    userId,
    conversationId,
    onMessage,
    onMessageDeleted,
    onReadState,
    onConversation,
    onRequest,
    onReconnect,
    onError,
}: ChatRealtimeOptions): () => void {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return () => {};

    const channelName = getChatRealtimeChannelName(userId, conversationId);
    const topic = `realtime:${channelName}`;

    const existingChannel = supabase
        .getChannels()
        .find((ch) => ch.topic === topic);
    if (existingChannel) {
        void supabase.removeChannel(existingChannel);
    }

    const channel = supabase.channel(channelName, {
        config: { private: true },
    });

    channel.on("broadcast", { event: "chat" }, ({ payload }) => {
        const data = payload as ChatRealtimePayload | undefined;
        if (!data?.kind) return;

        switch (data.kind) {
            case "message":
                onMessage?.(data);
                break;
            case "message_deleted":
                onMessageDeleted?.(data);
                break;
            case "read":
                onReadState?.(data);
                break;
            case "conversation":
                onConversation?.(data);
                break;
            case "request":
                onRequest?.(data);
                break;
        }
    });

    let hasSubscribed = false;
    channel.subscribe((status, error) => {
        if (status === "SUBSCRIBED") {
            if (hasSubscribed) onReconnect?.();
            hasSubscribed = true;
            return;
        }
        if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
            onError?.(status, error);
        }
    });

    return () => {
        void supabase.removeChannel(channel);
    };
}
