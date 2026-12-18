"use client";

import { useRef, useState, useCallback } from "react";

import type { ChatDataStatus } from "../types/types";
import useConversationFetch from "./useConversationFetch";
import useConversationRealtime from "./useConversationRealtime";
import type { ChatConversationSummary, ChatMessageRequest } from "../types/api";
import { getCachedChatData, setCachedChatData, invalidateChatDirectory } from "../api/cache";

interface DirectoryCache {
    messageRequests: ChatMessageRequest[];
    conversations: ChatConversationSummary[];
}

export default function useConversationList(activeConversationId?: string) {
    const userIdRef = useRef<string | null>(null);
    const recentlyReadAtRef = useRef(new Map<string, number>());

    const [attempt, setAttempt] = useState(0);
    const [error, setError] = useState<string>();
    const [currentUserId, setCurrentUserId] = useState("");
    const [status, setStatus] = useState<ChatDataStatus>("loading");
    const [messageRequests, setMessageRequests] = useState<ChatMessageRequest[]>([]);
    const [conversations, setConversations] = useState<ChatConversationSummary[]>([]);

    const syncDirectoryCache = useCallback((items: ChatConversationSummary[], requests?: ChatMessageRequest[]) => {
        const userId = userIdRef.current;

        if (!userId) return;

        const existing = getCachedChatData<DirectoryCache>(userId, "directory", 30_000);

        setCachedChatData<DirectoryCache>(userId, "directory", {
            conversations: items,
            messageRequests: requests ?? existing?.messageRequests ?? [],
        }, 30_000);
    }, []);

    useConversationFetch({
        attempt,
        activeConversationId,
        userIdRef,
        recentlyReadAtRef,
        setAttempt,
        setCurrentUserId,
        setConversations,
        setMessageRequests,
        setError,
        setStatus,
        syncDirectoryCache,
    });

    const refreshInBackground = useCallback(() => setAttempt((value) => value + 1), []);

    useConversationRealtime({
        userId: currentUserId,
        activeConversationId,
        userIdRef,
        recentlyReadAtRef,
        setConversations,
        syncDirectoryCache,
        refresh: refreshInBackground,
    });

    const markConversationReadLocally = useCallback((conversationId: string) => {
        recentlyReadAtRef.current.set(conversationId, Date.now());

        invalidateChatDirectory(userIdRef.current ?? "");

        setConversations((current) => {
            const next = current.map((item) => (
                item.id === conversationId ? { ...item, unreadCount: 0 } : item)
            );

            syncDirectoryCache(next);

            return next;
        });
    }, [syncDirectoryCache]);

    const refresh = useCallback(() => {
        setError(undefined);
        setStatus(conversations.length || messageRequests.length ? "refreshing" : "loading");
        setAttempt((value) => value + 1);
    }, [conversations.length, messageRequests.length]);

    const retry = useCallback(() => {
        setError(undefined);
        setStatus("loading");
        setAttempt((value) => value + 1);
    }, []);

    return {
        error,
        retry,
        status,
        refresh,
        conversations,
        currentUserId,
        messageRequests,
        refreshInBackground,
        markConversationReadLocally,
        isLoading: status === "loading",
    };
}
