"use client";

import { useCallback, useEffect, useState } from "react";

import useChatSending from "./useChatSending";
import { getChatSession } from "../api/client";
import useMessagePaging from "./useMessagePaging";
import { getChatErrorMessage } from "../utils/errors";
import type { ChatDataStatus, ChatMessage } from "../types/types";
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
        if (!enabled) {
            setError(undefined);
            setMessages([]);
            setNextCursor(null);
            setStatus("ready");
            return;
        }

        const controller = new AbortController();
        let isCurrent = true;

        const loadMessages = async () => {
            setError(undefined);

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

    const handleSent = useCallback(
        (message: ChatMessage, currentSession: ChatMessageSession) => {
            const cached = cacheSentChatMessage(
                currentSession.userId,
                conversationId,
                message,
            );
            setMessages(cached.messages);
            setNextCursor(cached.nextCursor);
            setError(undefined);
            setStatus("ready");
        },
        [conversationId],
    );
    const sending = useChatSending({
        conversationId,
        enabled,
        onSent: handleSent,
    });

    const retry = useCallback(() => {
        setError(undefined);
        setStatus(messages.length ? "refreshing" : "loading");
        setAttempt((current) => current + 1);
    }, [messages.length]);

    const paging = useMessagePaging({
        conversationId,
        currentMessages: messages,
        nextCursor,
        session,
        setMessages,
        setNextCursor,
    });

    return {
        error,
        sendError: sending.error,
        isSending: sending.isSending,
        sendMessage: sending.sendMessage,
        isLoadingOlder: paging.isLoading,
        loadOlder: paging.loadOlder,
        messages,
        nextCursor,
        olderError: paging.error,
        retry,
        status,
    };
}
