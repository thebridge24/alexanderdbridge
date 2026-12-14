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
const READ_GRACE_MS = 4_000;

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

export default function useConversationList(activeConversationId?: string) {
    const [attempt, setAttempt] = useState(0);
    const [error, setError] = useState<string>();
    const [currentUserId, setCurrentUserId] = useState("");
    const [status, setStatus] = useState<ChatDataStatus>("loading");
    const [messageRequests, setMessageRequests] = useState<ChatMessageRequest[]>([]);
    const [conversations, setConversations] = useState<ChatConversationSummary[]>([]);

    const isFetchingRef = useRef(false);
    const pendingBgRefreshRef = useRef(false);
    const backgroundRefreshRef = useRef(false);
    const userIdRef = useRef<string | null>(null);
    const appliedMessageIdsRef = useRef(new Set<string>());
    const appliedReadStatesRef = useRef(new Set<string>());
    const recentlyReadAtRef = useRef(new Map<string, number>());
    const activeConversationIdRef = useRef<string | undefined>(activeConversationId);
    const directoryRefreshTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

    const scheduleDirectoryRefresh = useCallback(() => {
        if (directoryRefreshTimerRef.current) {
            clearTimeout(directoryRefreshTimerRef.current);
        }
        directoryRefreshTimerRef.current = setTimeout(() => {
            backgroundRefreshRef.current = true;
            setAttempt((current) => current + 1);
        }, 150);
    }, []);

    useEffect(
        () => () => {
            if (directoryRefreshTimerRef.current) {
                clearTimeout(directoryRefreshTimerRef.current);
            }
        },
        [],
    );

    useEffect(() => {
        activeConversationIdRef.current = activeConversationId;
    }, [activeConversationId]);

    const syncDirectoryCache = useCallback(
        (
            nextConversations: ChatConversationSummary[],
            nextRequests?: ChatMessageRequest[],
        ) => {
            const uid = userIdRef.current;
            if (!uid) return;
            const existing = getCachedChatData<ChatDirectoryCache>(
                uid,
                "directory",
                DIRECTORY_CACHE_TTL,
            );
            setCachedChatData<ChatDirectoryCache>(
                uid,
                "directory",
                {
                    conversations: nextConversations,
                    messageRequests: nextRequests ?? existing?.messageRequests ?? [],
                },
                DIRECTORY_CACHE_TTL,
            );
        },
        [],
    );

    const reconcileWithRecentReads = useCallback(
        (list: ChatConversationSummary[]): ChatConversationSummary[] => {
            const now = Date.now();
            for (const [convId, markedAt] of recentlyReadAtRef.current.entries()) {
                if (now - markedAt > READ_GRACE_MS) {
                    recentlyReadAtRef.current.delete(convId);
                }
            }

            return list.map((conversation) => {
                const markedAt = recentlyReadAtRef.current.get(conversation.id);
                const isActive = activeConversationIdRef.current === conversation.id;
                if (isActive || (markedAt && now - markedAt <= READ_GRACE_MS)) {
                    return conversation.unreadCount === 0
                        ? conversation
                        : { ...conversation, unreadCount: 0 };
                }
                return conversation;
            });
        },
        [],
    );

    useEffect(() => {
        let isCurrent = true;
        const controller = new AbortController();

        const loadConversations = async () => {
            if (isFetchingRef.current) {
                if (backgroundRefreshRef.current) {
                    pendingBgRefreshRef.current = true;
                }
                backgroundRefreshRef.current = false;
                return;
            }

            isFetchingRef.current = true;
            const isBackgroundRefresh = backgroundRefreshRef.current;
            backgroundRefreshRef.current = false;

            try {
                const { accessToken, userId } = await getChatSession();
                if (!isCurrent) return;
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
                    const reconciledCached = reconcileWithRecentReads(
                        sortByRecentActivity(cached.conversations),
                    );
                    setConversations(reconciledCached);
                    setMessageRequests(cached.messageRequests);
                    if (!isBackgroundRefresh) {
                        setStatus(
                            reconciledCached.length || cached.messageRequests.length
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

                const sortedResult = reconcileWithRecentReads(
                    sortByRecentActivity(result),
                );
                const pendingRequests = requests.filter(
                    (request) => request.status === "pending",
                );

                setConversations(sortedResult);
                setMessageRequests(pendingRequests);
                syncDirectoryCache(sortedResult, pendingRequests);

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
            } finally {
                isFetchingRef.current = false;
                if (isCurrent && pendingBgRefreshRef.current) {
                    pendingBgRefreshRef.current = false;
                    backgroundRefreshRef.current = true;
                    setAttempt((current) => current + 1);
                }
            }
        };

        void loadConversations();

        return () => {
            isCurrent = false;
            controller.abort();
        };
    }, [attempt, reconcileWithRecentReads, syncDirectoryCache]);

    const markConversationReadLocally = useCallback((conversationId: string) => {
        recentlyReadAtRef.current.set(conversationId, Date.now());
        invalidateChatDirectory(userIdRef.current ?? "");
        setConversations((current) => {
            const next = current.map((conversation) =>
                conversation.id === conversationId
                    ? { ...conversation, unreadCount: 0 }
                    : conversation,
            );
            syncDirectoryCache(next);
            return next;
        });
    }, [syncDirectoryCache]);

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

            const isViewingRoom = activeConversationIdRef.current === conversationId;
            if (isViewingRoom) {
                recentlyReadAtRef.current.set(conversationId, Date.now());
            }

            setConversations((current) => {
                const updated = current.map((conversation) => {
                    if (conversation.id !== conversationId) return conversation;
                    const shouldStayZero =
                        message.senderId === userIdRef.current || isViewingRoom;
                    return {
                        ...conversation,
                        updatedAt: message.createdAt,
                        unreadCount: shouldStayZero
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
                    };
                });
                const sorted = sortByRecentActivity(updated);
                syncDirectoryCache(sorted);
                return sorted;
            });
        },
        [syncDirectoryCache],
    );

    const applyRealtimeRead = useCallback(
        (payload?: ChatRealtimePayload) => {
            const readerId =
                payload?.readerId ?? payload?.requesterId ?? payload?.targetId;
            const readThroughAt =
                payload?.readThroughAt ?? payload?.message?.createdAt;
            const conversationId = payload?.conversationId;
            if (!readerId || !readThroughAt || !conversationId) return;
            const readKey = `${conversationId}:${readerId}:${readThroughAt}`;
            if (appliedReadStatesRef.current.has(readKey)) return;
            appliedReadStatesRef.current.add(readKey);
            if (appliedReadStatesRef.current.size > 500) {
                appliedReadStatesRef.current.clear();
            }

            if (readerId === userIdRef.current) {
                recentlyReadAtRef.current.set(conversationId, Date.now());
            }

            setConversations((current) => {
                const next = current.map((conversation) => {
                    if (conversation.id !== conversationId) return conversation;

                    if (readerId === userIdRef.current) {
                        return { ...conversation, unreadCount: 0 };
                    }

                    if (!conversation.lastMessage) return conversation;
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
                });
                syncDirectoryCache(next);
                return next;
            });
        },
        [syncDirectoryCache],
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
            onRequest: scheduleDirectoryRefresh,
            onConversation: (payload) => {
                if (payload?.conversationId) {
                    invalidateChatDirectory(userIdRef.current ?? "");
                }
                scheduleDirectoryRefresh();
            },
            onReconnect: refreshInBackground,
        });
    }, [
        currentUserId,
        applyRealtimeMessage,
        applyRealtimeRead,
        refreshInBackground,
        scheduleDirectoryRefresh,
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
