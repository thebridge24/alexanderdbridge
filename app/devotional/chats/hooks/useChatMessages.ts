"use client";

import { useCallback, useEffect, useState } from "react";

import useChatSending from "./useChatSending";
import { getChatSession } from "../api/client";
import useChatRealtime from "./useChatRealtime";
import useMessagePaging from "./useMessagePaging";
import { isChatApiMessage } from "../api/messages";
import { getChatErrorMessage } from "../utils/errors";
import type { ChatDataStatus, ChatMessage } from "../types/types";
import {
    mergeChatMessages,
    replacePendingChatMessage,
    toChatMessage,
} from "../utils/messages";
import {
    fetchLatestChatMessages,
    type ChatMessageSession,
} from "../api/history";
import {
    cacheSentChatMessage,
    saveChatMessageCache,
    getCachedChatMessages,
    isChatMessageCacheFresh,
} from "../api/cache";

export default function useChatMessages(
    conversationId: string,
    enabled = true,
    isGroup = false,
) {
    const [attempt, setAttempt] = useState(0);
    const [error, setError] = useState<string>();
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [status, setStatus] = useState<ChatDataStatus>("loading");
    const [nextCursor, setNextCursor] = useState<string | null>(null);
    const [session, setSession] = useState<ChatMessageSession | null>(null);

    useEffect(() => {
        if (!enabled) return;

        const controller = new AbortController();
        let isCurrent = true;

        const loadMessages = async () => {
            try {
                const currentSession = await getChatSession();
                if (!isCurrent) return;
                setSession(currentSession);

                const cached = getCachedChatMessages(
                    currentSession.userId,
                    conversationId,
                );
                if (cached) {
                    setMessages(cached.messages);
                    setNextCursor(cached.nextCursor);
                    setStatus(cached.messages.length ? "ready" : "empty");
                    if (attempt === 0 && isChatMessageCacheFresh(cached)) return;
                } else {
                    setMessages([]);
                    setNextCursor(null);
                }

                setStatus(cached?.messages.length ? "refreshing" : "loading");
                const result = await fetchLatestChatMessages(
                    conversationId,
                    currentSession,
                    controller.signal,
                    cached,
                );
                if (!isCurrent) return;

                setMessages(result.messages);
                setNextCursor(result.nextCursor);
                setStatus(result.messages.length ? "ready" : "empty");
            } catch (loadError) {
                if (!isCurrent || controller.signal.aborted) return;
                setError(
                    getChatErrorMessage(
                        loadError,
                        "Messages could not be loaded.",
                    ),
                );
                setStatus("error");
            }
        };

        void loadMessages();

        return () => {
            isCurrent = false;
            controller.abort();
        };
    }, [attempt, conversationId, enabled]);

    const handlePending = useCallback((message: ChatMessage) => {
        setMessages((current) => mergeChatMessages(current, [message]));
    }, []);
    const handleFailed = useCallback((pendingId: string) => {
        setMessages((current) =>
            current.filter((message) => message.id !== pendingId),
        );
    }, []);
    const handleSent = useCallback(
        (
            message: ChatMessage,
            currentSession: ChatMessageSession,
            pendingId: string,
        ) => {
            const cached = cacheSentChatMessage(
                currentSession.userId,
                conversationId,
                message,
                pendingId,
            );
            setMessages((current) =>
                replacePendingChatMessage(
                    current,
                    pendingId,
                    message,
                ),
            );
            setNextCursor(cached.nextCursor);
            setError(undefined);
            setStatus("ready");
        },
        [conversationId],
    );
    const sending = useChatSending({
        conversationId,
        enabled,
        onPending: handlePending,
        onSent: handleSent,
        onFailed: handleFailed,
    });

    const retry = useCallback(() => {
        setError(undefined);
        setStatus(messages.length ? "refreshing" : "loading");
        setAttempt((current) => current + 1);
    }, [messages.length]);

    const refreshInBackground = useCallback(() => {
        setError(undefined);
        setAttempt((current) => current + 1);
    }, []);

    const handleRealtimeMessage = useCallback(
        (payload?: {
            message?: unknown;
        }) => {
            if (
                session &&
                payload?.message &&
                isChatApiMessage(payload.message)
            ) {
                const incoming = toChatMessage(
                    payload.message,
                    session.userId,
                );
                setMessages((current) =>
                    mergeChatMessages(current, [incoming]),
                );
                saveChatMessageCache(
                    session.userId,
                    conversationId,
                    {
                        messages: mergeChatMessages(
                            getCachedChatMessages(
                                session.userId,
                                conversationId,
                            )?.messages ?? [],
                            [incoming],
                        ),
                        nextCursor:
                            getCachedChatMessages(
                                session.userId,
                                conversationId,
                            )?.nextCursor ?? null,
                        cachedAt: Date.now(),
                    },
                );
            }
            refreshInBackground();
        },
        [conversationId, refreshInBackground, session],
    );

    const handleRealtimeRead = useCallback(
        (payload?: {
            row?: Record<string, unknown>;
            readerId?: string;
            readThroughAt?: string;
        }) => {
            const readerId =
                payload?.readerId ??
                (typeof payload?.row?.user_id === "string"
                    ? payload.row.user_id
                    : undefined);
            const readThroughAt =
                payload?.readThroughAt ??
                (typeof payload?.row?.last_read_at === "string"
                    ? payload.row.last_read_at
                    : undefined);
            if (
                session &&
                !isGroup &&
                typeof readerId === "string" &&
                readerId !== session.userId &&
                typeof readThroughAt === "string"
            ) {
                const readTime = Date.parse(readThroughAt);
                setMessages((current) =>
                    current.map((message) =>
                        message.isMine &&
                        message.timestamp.getTime() <= readTime
                            ? { ...message, deliveryStatus: "read" }
                            : message,
                    ),
                );
            }
            refreshInBackground();
        },
        [isGroup, refreshInBackground, session],
    );

    useChatRealtime({
        userId: session?.userId,
        conversationId,
        enabled,
        onMessage: handleRealtimeMessage,
        onReadState: handleRealtimeRead,
        onReconnect: refreshInBackground,
    });

    const paging = useMessagePaging({
        conversationId,
        currentMessages: messages,
        nextCursor,
        session,
        setMessages,
        setNextCursor,
    });
    const latestMessage = messages[messages.length - 1];
    const hasUnreadMessages = Boolean(
        enabled &&
        latestMessage &&
        !latestMessage.isMine &&
        latestMessage.deliveryStatus === "sent",
    );

    return {
        error: enabled ? error : undefined,
        sendError: sending.error,
        isSending: sending.isSending,
        sendMessage: sending.sendMessage,
        isLoadingOlder: paging.isLoading,
        loadOlder: paging.loadOlder,
        messages: enabled ? messages : [],
        nextCursor: enabled ? nextCursor : null,
        olderError: paging.error,
        hasUnreadMessages,
        refreshInBackground,
        retry,
        status: enabled ? status : "ready",
    };
}
