"use client";

import { useState, useEffect, useCallback, useRef } from "react";

import { getChatSession } from "../api/client";
import type { ChatDataStatus } from "../types/types";
import { getChatErrorMessage } from "../utils/errors";
import { fetchMessageRequests } from "../api/requests";
import { fetchConversations } from "../api/conversations";
import type {
    ChatMessageRequest,
    ChatConversationSummary,
} from "../types/api";
import {
    getCachedChatData,
    setCachedChatData,
    invalidateChatDirectory,
} from "../api/cache";

const DIRECTORY_CACHE_TTL = 30_000;

interface ChatDirectoryCache {
    conversations: ChatConversationSummary[];
    messageRequests: ChatMessageRequest[];
}

export default function useConversationList() {
    const [attempt, setAttempt] = useState(0);
    const [error, setError] = useState<string>();
    const [status, setStatus] = useState<ChatDataStatus>("loading");
    const [messageRequests, setMessageRequests] = useState<ChatMessageRequest[]>([]);
    const [conversations, setConversations] = useState<ChatConversationSummary[]>([]);
    const [currentUserId, setCurrentUserId] = useState("");
    const userIdRef = useRef<string | null>(null);

    useEffect(() => {
        let isCurrent = true;
        const controller = new AbortController();

        const loadConversations = async () => {
            try {
                const { accessToken, userId } = await getChatSession();
                userIdRef.current = userId;
                setCurrentUserId(userId);
                const cached = attempt === 0
                    ? getCachedChatData<ChatDirectoryCache>(
                        userId,
                        "directory",
                        DIRECTORY_CACHE_TTL,
                    )
                    : undefined;
                if (cached) {
                    setConversations(cached.conversations);
                    setMessageRequests(cached.messageRequests);
                    setStatus(
                        cached.conversations.length || cached.messageRequests.length
                            ? "ready"
                            : "empty",
                    );
                    return;
                }

                const [result, requests] = await Promise.all([
                    fetchConversations(accessToken, controller.signal),
                    fetchMessageRequests(accessToken, controller.signal),
                ]);
                if (!isCurrent) return;

                setConversations(result);
                const pendingRequests = requests.filter(
                    (request) => request.status === "pending",
                );
                const directory = {
                    conversations: result,
                    messageRequests: pendingRequests,
                };
                setCachedChatData(
                    userId,
                    "directory",
                    directory,
                    DIRECTORY_CACHE_TTL,
                );
                setMessageRequests(pendingRequests);
                setStatus(
                    result.length || pendingRequests.length ? "ready" : "empty",
                );
            } catch (loadError) {
                if (!isCurrent || controller.signal.aborted) return;
                setError(
                    getChatErrorMessage(
                        loadError,
                        "Conversations could not be loaded.",
                    ),
                );
                setStatus("error");
            }
        };

        void loadConversations();

        return () => {
            isCurrent = false;
            controller.abort();
        };
    }, [attempt]);

    const markConversationReadLocally = useCallback((conversationId: string) => {
        invalidateChatDirectory(userIdRef.current ?? "");
        setConversations((current) =>
            current.map((conversation) =>
                conversation.id === conversationId
                    ? { ...conversation, unreadCount: 0 }
                    : conversation,
            ),
        );
    }, []);

    const refresh = useCallback(() => {
        setError(undefined);
        setStatus(
            conversations.length || messageRequests.length
                ? "refreshing"
                : "loading",
        );
        setAttempt((current) => current + 1);
    }, [conversations.length, messageRequests.length]);

    const retry = useCallback(() => {
        setError(undefined);
        setStatus("loading");
        setAttempt((current) => current + 1);
    }, []);

    return {
        conversations,
        messageRequests,
        currentUserId,
        markConversationReadLocally,
        error,
        isLoading: status === "loading",
        refresh,
        retry,
        status,
    };
}
