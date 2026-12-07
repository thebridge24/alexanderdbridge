"use client";

import { useCallback, useEffect, useState } from "react";

import { getChatSession } from "../api/client";
import useMessagePaging from "./useMessagePaging";
import { getChatErrorMessage } from "../utils/errors";
import type { ChatDataStatus, ChatMessage } from "../types/types";
import {
    getCachedChatMessages,
    fetchLatestChatMessages,
    isChatMessageCacheFresh,
    type ChatMessageSession,
} from "../api/history";

export default function useChatMessages(conversationId: string) {
    const [attempt, setAttempt] = useState(0);
    const [error, setError] = useState<string>();
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [status, setStatus] = useState<ChatDataStatus>("loading");
    const [nextCursor, setNextCursor] = useState<string | null>(null);
    const [session, setSession] = useState<ChatMessageSession | null>(null);

    useEffect(() => {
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
    }, [attempt, conversationId]);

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
        isLoadingOlder: paging.isLoading,
        loadOlder: paging.loadOlder,
        messages,
        nextCursor,
        olderError: paging.error,
        retry,
        status,
    };
}
