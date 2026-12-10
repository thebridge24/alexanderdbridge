"use client";

import { useCallback, useEffect, useState } from "react";

import useChatSending from "./useChatSending";
import { getChatSession } from "../api/client";
import useChatRealtime from "./useChatRealtime";
import useMessagePaging from "./useMessagePaging";
import { getChatErrorMessage } from "../utils/errors";
import type { ChatDataStatus, ChatMessage } from "../types/types";
import { mergeChatMessages, sortChatMessages } from "../utils/messages";
import {
    fetchLatestChatMessages,
    type ChatMessageSession,
} from "../api/history";
import {
    cacheSentChatMessage,
    getCachedChatMessages,
    isChatMessageCacheFresh,
} from "../api/cache";

export default function useChatMessages(
    conversationId: string,
    enabled = true,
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
                sortChatMessages(
                    current.map((item) =>
                        item.id === pendingId
                            ? { ...message, clientId: pendingId }
                            : item,
                    ),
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

    useChatRealtime({
        userId: session?.userId,
        conversationId,
        enabled,
        onMessage: retry,
        onReadState: retry,
        onReconnect: retry,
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
        retry,
        status: enabled ? status : "ready",
    };
}
