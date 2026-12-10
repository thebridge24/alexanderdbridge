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
    subscribeToChatRealtime,
    type ChatRealtimePayload,
} from "../api/realtime";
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

function sortByRecentActivity(
    list: ChatConversationSummary[],
): ChatConversationSummary[] {
    return [...list].sort(
        (a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt),
    );
}

export default function useConversationList() {
    const [attempt, setAttempt] = useState(0);
    const [error, setError] = useState<string>();
    const [status, setStatus] = useState<ChatDataStatus>("loading");
    const [messageRequests, setMessageRequests] = useState<ChatMessageRequest[]>([]);
    const [conversations, setConversations] = useState<ChatConversationSummary[]>([]);
    const [currentUserId, setCurrentUserId] = useState("");
    const userIdRef = useRef<string | null>(null);
    const backgroundRefreshRef = useRef(false);
    const appliedMessageIdsRef = useRef(new Set<string>());
    const appliedReadStatesRef = useRef(new Set<string>());

    useEffect(() => {
        let isCurrent = true;
        const controller = new AbortController();

        const loadConversations = async () => {
            const isBackgroundRefresh = backgroundRefreshRef.current;
            backgroundRefreshRef.current = false;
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
                    setConversations(sortByRecentActivity(cached.conversations));
                    setMessageRequests(cached.messageRequests);
                    if (!isBackgroundRefresh) {
                        setStatus(
                            cached.conversations.length || cached.messageRequests.length
                                ? "ready"
                                : "empty",
                        );
                    }
                    return;
                }

                const [result, requests] = await Promise.all([
                    fetchConversations(accessToken, controller.signal),
                    fetchMessageRequests(accessToken, controller.signal),
                ]);
                if (!isCurrent) return;

                const sortedResult = sortByRecentActivity(result);
                setConversations(sortedResult);
                const pendingRequests = requests.filter(
                    (request) => request.status === "pending",
                );
                const directory = {
                    conversations: sortedResult,
                    messageRequests: pendingRequests,
                };
                setCachedChatData(
                    userId,
                    "directory",
                    directory,
                    DIRECTORY_CACHE_TTL,
                );
                setMessageRequests(pendingRequests);
                if (!isBackgroundRefresh) {
                    setStatus(
                        sortedResult.length || pendingRequests.length ? "ready" : "empty",
                    );
                }
            } catch (loadError) {
                if (!isCurrent || controller.signal.aborted) return;
                setError(
                    getChatErrorMessage(
                        loadError,
                        "Conversations could not be loaded.",
                    ),
                );
                if (!isBackgroundRefresh) setStatus("error");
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

    const applyRealtimeMessage = useCallback(
        (payload?: ChatRealtimePayload) => {
            const message = payload?.message;
            const conversationId =
                payload?.conversationId ?? message?.conversationId;
            if (!message || !conversationId) return;
            if (appliedMessageIdsRef.current.has(message.id)) return;
            appliedMessageIdsRef.current.add(message.id);
            if (appliedMessageIdsRef.current.size > 500) {
                appliedMessageIdsRef.current.clear();
            }

            setConversations((current) => {
                const updated = current.map((conversation) =>
                    conversation.id === conversationId
                        ? {
                            ...conversation,
                            updatedAt: message.createdAt,
                            unreadCount:
                                message.senderId === userIdRef.current
                                    ? 0
                                    : conversation.unreadCount + 1,
                            lastMessage: {
                                id: message.id,
                                body: message.body,
                                senderId: message.senderId,
                                createdAt: message.createdAt,
                                isRead: message.isRead,
                                readByCount: message.readByCount,
                                recipientCount: message.recipientCount,
                            },
                        }
                        : conversation,
                );
                return sortByRecentActivity(updated);
            });
        },
        [],
    );

    const applyRealtimeRead = useCallback(
        (payload?: ChatRealtimePayload) => {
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
            const conversationId = payload?.conversationId;
            if (!readerId || !readThroughAt || !conversationId) return;
            const readKey =
                `${conversationId}:${readerId}:${readThroughAt}`;
            if (appliedReadStatesRef.current.has(readKey)) return;
            appliedReadStatesRef.current.add(readKey);
            if (appliedReadStatesRef.current.size > 500) {
                appliedReadStatesRef.current.clear();
            }

            setConversations((current) =>
                current.map((conversation) => {
                    if (
                        conversation.id !== conversationId ||
                        !conversation.lastMessage
                    ) {
                        return conversation;
                    }
                    if (readerId === userIdRef.current) {
                        return { ...conversation, unreadCount: 0 };
                    }

                    const lastMessage = conversation.lastMessage;
                    if (
                        Date.parse(lastMessage.createdAt) >
                        Date.parse(readThroughAt)
                    ) {
                        return conversation;
                    }

                    const readByCount = Math.min(
                        lastMessage.recipientCount,
                        lastMessage.readByCount + 1,
                    );
                    return {
                        ...conversation,
                        lastMessage: {
                            ...lastMessage,
                            readByCount,
                            isRead:
                                readByCount === lastMessage.recipientCount,
                        },
                    };
                }),
            );
        },
        [],
    );

    const refresh = useCallback(() => {
        backgroundRefreshRef.current = false;
        setError(undefined);
        setStatus(
            conversations.length || messageRequests.length
                ? "refreshing"
                : "loading",
        );
        setAttempt((current) => current + 1);
    }, [conversations.length, messageRequests.length]);

    const refreshInBackground = useCallback(() => {
        backgroundRefreshRef.current = true;
        setAttempt((current) => current + 1);
    }, []);

    const retry = useCallback(() => {
        setError(undefined);
        setStatus("loading");
        setAttempt((current) => current + 1);
    }, []);

    useEffect(() => {
        if (!currentUserId) return;

        return subscribeToChatRealtime({
            userId: currentUserId,
            onMessage: applyRealtimeMessage,
            onReadState: applyRealtimeRead,
            onRequest: refreshInBackground,
            onReconnect: refreshInBackground,
        });
    }, [
        currentUserId,
        applyRealtimeMessage,
        applyRealtimeRead,
        refreshInBackground,
    ]);

    return {
        conversations,
        messageRequests,
        currentUserId,
        markConversationReadLocally,
        applyRealtimeMessage,
        applyRealtimeRead,
        error,
        isLoading: status === "loading",
        refresh,
        refreshInBackground,
        retry,
        status,
    };
}
