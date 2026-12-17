"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import useChatSending from "./useChatSending";
import { getChatSession } from "../api/client";
import useChatRealtime from "./useChatRealtime";
import useMessagePaging from "./useMessagePaging";
import { isChatApiMessage } from "../api/messages";
import { getChatErrorMessage } from "../utils/errors";
import type { ChatDataStatus, ChatMessage, ToastErrorFn } from "../types/types";
import {
    fetchLatestChatMessages,
    type ChatMessageSession,
} from "../api/history";
import {
    toChatMessage,
    sortChatMessages,
    mergeChatMessages,
    replacePendingChatMessage,
} from "../utils/messages";
import {
    cacheSentChatMessage,
    saveChatMessageCache,
    getCachedChatMessages,
    isChatMessageCacheFresh,
    invalidateConversationMessages,
} from "../api/cache";

export default function useChatMessages(
    conversationId: string,
    enabled = true,
    isGroup = false,
    onError?: ToastErrorFn,
) {
    const [attempt, setAttempt] = useState(0);
    const [error, setError] = useState<string>();
    const messagesRef = useRef<ChatMessage[]>([]);
    const sessionRef = useRef<ChatMessageSession | null>(null);
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [status, setStatus] = useState<ChatDataStatus>("loading");
    const [nextCursor, setNextCursor] = useState<string | null>(null);
    const [session, setSession] = useState<ChatMessageSession | null>(null);

    useEffect(() => {
        messagesRef.current = messages;
    }, [messages]);

    useEffect(() => {
        sessionRef.current = session;
    }, [session]);

    useEffect(() => {
        if (!enabled) return;

        const controller = new AbortController();
        let isCurrent = true;

        const loadMessages = async () => {
            try {
                const currentSession = await getChatSession();
                if (!isCurrent) return;
                sessionRef.current = currentSession;
                setSession(currentSession);

                const cached = getCachedChatMessages(
                    currentSession.userId,
                    conversationId,
                );
                if (cached) {
                    const sortedCached = sortChatMessages(cached.messages);
                    setMessages(sortedCached);
                    setNextCursor(cached.nextCursor);
                    setStatus(sortedCached.length ? "ready" : "empty");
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

                const sortedResult = sortChatMessages(result.messages);
                setMessages(sortedResult);
                setNextCursor(result.nextCursor);
                setStatus(sortedResult.length ? "ready" : "empty");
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

    const getLatestTimestampMs = useCallback(() => {
        return messagesRef.current.reduce(
            (maxMs, item) => Math.max(maxMs, item.timestamp.getTime()),
            0,
        );
    }, []);

    const handlePending = useCallback((message: ChatMessage) => {
        setMessages((current) =>
            mergeChatMessages(current, [message], { sort: true }),
        );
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
                sortChatMessages(
                    replacePendingChatMessage(
                        current,
                        pendingId,
                        message,
                    ),
                ),
            );
            setNextCursor(cached.nextCursor);
            setError(undefined);
            setStatus("ready");
            invalidateConversationMessages(currentSession.userId, conversationId);
        },
        [conversationId],
    );

    const sending = useChatSending({
        conversationId,
        enabled,
        onError,
        getLatestTimestampMs,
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
            const activeSession = sessionRef.current;
            if (
                activeSession &&
                payload?.message &&
                isChatApiMessage(payload.message)
            ) {
                const incoming = toChatMessage(
                    payload.message,
                    activeSession.userId,
                );
                setMessages((current) =>
                    mergeChatMessages(current, [incoming], { sort: true }),
                );
                const existingCache = getCachedChatMessages(
                    activeSession.userId,
                    conversationId,
                );
                const mergedCacheMessages = mergeChatMessages(
                    existingCache?.messages ?? [],
                    [incoming],
                    { sort: true },
                );
                saveChatMessageCache(
                    activeSession.userId,
                    conversationId,
                    {
                        messages: mergedCacheMessages,
                        nextCursor: existingCache?.nextCursor ?? null,
                        cachedAt: Date.now(),
                    },
                );

                // Own messages are already merged and cached by handleSent.
                if (incoming.isMine) return;
            }
            refreshInBackground();
        },
        [conversationId, refreshInBackground],
    );

    const handleRealtimeRead = useCallback(
        (payload?: {
            row?: Record<string, unknown>;
            readerId?: string;
            readThroughAt?: string;
        }) => {
            const activeSession = sessionRef.current;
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
                activeSession &&
                !isGroup &&
                typeof readerId === "string" &&
                readerId !== activeSession.userId &&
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
        [isGroup, refreshInBackground],
    );

    const handleRealtimeMessageDeleted = useCallback(
        (payload?: { messageId?: string; message?: unknown }) => {
            const activeSession = sessionRef.current;
            const deletedId =
                payload?.messageId ??
                (payload?.message &&
                    typeof payload.message === "object" &&
                    "id" in payload.message &&
                    typeof payload.message.id === "string"
                    ? payload.message.id
                    : undefined);
            if (deletedId) {
                setMessages((current) => {
                    const next = current.map((item) =>
                        item.id === deletedId
                            ? { ...item, content: "This message was deleted." }
                            : item,
                    );
                    if (activeSession) {
                        const existingCache = getCachedChatMessages(
                            activeSession.userId,
                            conversationId,
                        );
                        if (existingCache) {
                            saveChatMessageCache(
                                activeSession.userId,
                                conversationId,
                                {
                                    ...existingCache,
                                    messages: mergeChatMessages(
                                        existingCache.messages,
                                        next,
                                        { sort: true },
                                    ),
                                },
                            );
                        }
                    }
                    return next;
                });
            }
            refreshInBackground();
        },
        [conversationId, refreshInBackground],
    );

    useChatRealtime({
        userId: session?.userId,
        conversationId,
        enabled,
        onMessage: handleRealtimeMessage,
        onReadState: handleRealtimeRead,
        onReconnect: refreshInBackground,
        onMessageDeleted: handleRealtimeMessageDeleted,
    });

    const paging = useMessagePaging({
        conversationId,
        currentMessages: messages,
        nextCursor,
        session,
        onError,
        setMessages,
        setNextCursor,
    });

    const hasUnreadMessages = Boolean(
        enabled &&
        messages.some((msg) => !msg.isMine && msg.deliveryStatus === "sent"),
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
        currentUser: session?.currentUser,
        refreshInBackground,
        retry,
        status: enabled ? status : "ready",
    };
}
