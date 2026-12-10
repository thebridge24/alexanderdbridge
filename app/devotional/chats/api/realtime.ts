import type { ChatApiMessage } from "../types/api";
import type { RealtimeChannel } from "@supabase/realtime-js";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export interface ChatRealtimePayload {
    kind: "message" | "read" | "request";
    conversationId?: string;
    message?: ChatApiMessage;
    row?: Record<string, unknown>;
    readerId?: string;
    readThroughAt?: string;
}

export interface ChatRealtimeOptions {
    userId: string;
    conversationId?: string;
    onMessage?: (payload?: ChatRealtimePayload) => void;
    onReadState?: (payload?: ChatRealtimePayload) => void;
    onRequest?: () => void;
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

function addChangeListener(
    channel: RealtimeChannel,
    table: "messages" | "conversation_participants" | "message_requests",
    filter: string | undefined,
    callback: (payload: ChatRealtimePayload) => void,
) {
    const config = {
        event: "*" as const,
        schema: "public",
        table,
        ...(filter ? { filter } : {}),
    };

    channel.on("postgres_changes", config, (payload) => {
        const record = (
            payload.eventType === "DELETE" ? payload.old : payload.new
        ) as Record<string, unknown> | undefined;

        const row = record ?? {};
        const conversationId =
            typeof row.conversation_id === "string"
                ? row.conversation_id
                : undefined;

        callback({
            kind:
                table === "messages"
                    ? "message"
                    : table === "conversation_participants"
                        ? "read"
                        : "request",
            conversationId,
            row,
        });
    });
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

    const roomFilter = conversationId
        ? `conversation_id=eq.${conversationId}`
        : undefined;

    if (conversationId) {
        addChangeListener(
            channel,
            "messages",
            roomFilter,
            onMessage ?? (() => {}),
        );
        addChangeListener(
            channel,
            "conversation_participants",
            roomFilter,
            onReadState ?? (() => {}),
        );
    } else {
        addChangeListener(
            channel,
            "message_requests",
            undefined,
            onRequest ? () => onRequest() : () => {},
        );
    }

    channel.on("broadcast", { event: "chat" }, ({ payload }) => {
        const data = payload as ChatRealtimePayload | undefined;
        if (!data?.kind) return;

        if (data.kind === "message") onMessage?.(data);
        if (data.kind === "read") onReadState?.(data);
        if (data.kind === "request") onRequest?.();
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

async function publishChatRealtime(
    channelName: string,
    kind: "message" | "read" | "request",
    payload?: object,
) {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    const channel = supabase.channel(channelName, {
        config: { private: true },
    });

    try {
        await new Promise<void>((resolve, reject) => {
            channel.subscribe((status, error) => {
                if (status === "SUBSCRIBED") {
                    channel
                        .send({
                            type: "broadcast",
                            event: "chat",
                            payload: { kind, ...payload },
                        })
                        .then(() => resolve())
                        .catch(reject);
                    return;
                }
                if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
                    reject(error ?? new Error(`Realtime ${status}`));
                }
            });
        });
    } finally {
        await supabase.removeChannel(channel);
    }
}

export async function publishConversationRealtime(
    conversationId: string,
    kind: "message" | "read",
    payload?: object,
) {
    await publishChatRealtime(
        getChatRealtimeChannelName("", conversationId),
        kind,
        { conversationId, ...payload },
    );
}

export async function publishDirectoryRealtime(
    userId: string,
    kind: "request",
) {
    await publishChatRealtime(
        getChatRealtimeChannelName(userId),
        kind,
    );
}
