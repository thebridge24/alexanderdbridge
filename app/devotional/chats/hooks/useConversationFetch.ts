"use client";

import { getChatSession } from "../api/client";
import { getCachedChatData } from "../api/cache";
import type { ChatDataStatus } from "../types/types";
import { getChatErrorMessage } from "../utils/errors";
import { fetchMessageRequests } from "../api/requests";
import { fetchConversations } from "../api/conversations";
import type { ChatConversationSummary, ChatMessageRequest } from "../types/api";
import { useEffect, type Dispatch, type RefObject, type SetStateAction } from "react";

interface DirectoryCache {
    messageRequests: ChatMessageRequest[];
    conversations: ChatConversationSummary[];
}

interface FetchOptions {
    attempt: number;
    activeConversationId?: string;
    userIdRef: RefObject<string | null>;
    setAttempt: Dispatch<SetStateAction<number>>;
    recentlyReadAtRef: RefObject<Map<string, number>>;
    setCurrentUserId: Dispatch<SetStateAction<string>>;
    setStatus: Dispatch<SetStateAction<ChatDataStatus>>;
    setError: Dispatch<SetStateAction<string | undefined>>;
    setMessageRequests: Dispatch<SetStateAction<ChatMessageRequest[]>>;
    setConversations: Dispatch<SetStateAction<ChatConversationSummary[]>>;
    syncDirectoryCache: (items: ChatConversationSummary[], requests?: ChatMessageRequest[]) => void;
}

function sortRecent(items: ChatConversationSummary[]) {
    return [...items].sort((a, b) =>
        Date.parse(b.updatedAt) - Date.parse(a.updatedAt));
}

function applyRecentReads(
    items: ChatConversationSummary[],
    activeId: string | undefined,
    recentlyRead: Map<string, number>,
) {
    const now = Date.now();
    for (const [id, time] of recentlyRead) {
        if (now - time > 4_000) recentlyRead.delete(id);
    }

    return items.map((item) => {
        const markedAt = recentlyRead.get(item.id);
        if (
            activeId === item.id ||
            (markedAt !== undefined && now - markedAt <= 4_000)
        ) {
            return item.unreadCount ? { ...item, unreadCount: 0 } : item;
        }

        return item;
    });
}

export default function useConversationFetch(options: FetchOptions) {
    const {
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
    } = options;

    useEffect(() => {
        let current = true;
        const controller = new AbortController();

        const load = async () => {
            try {
                const { accessToken, userId } = await getChatSession();

                if (!current) return;

                userIdRef.current = userId;
                setCurrentUserId(userId);

                const cached = attempt === 0
                    ? getCachedChatData<DirectoryCache>(userId, "directory", 30_000)
                    : undefined;

                if (cached) {
                    const conversations = applyRecentReads(
                        sortRecent(cached.conversations), activeConversationId, recentlyReadAtRef.current,
                    );

                    setConversations(conversations);
                    setMessageRequests(cached.messageRequests);
                    setError(undefined);
                    setStatus(conversations.length || cached.messageRequests.length ? "ready" : "empty");
                    setAttempt((value) => value + 1);

                    return;
                }

                const [result, requests] = await Promise.all([
                    fetchConversations(accessToken, controller.signal),
                    fetchMessageRequests(accessToken, controller.signal),
                ]);

                if (!current) return;

                const conversations = applyRecentReads(sortRecent(result), activeConversationId, recentlyReadAtRef.current);
                const pending = requests.filter((request) => request.status === "pending");

                setConversations(conversations);
                setMessageRequests(pending);
                syncDirectoryCache(conversations, pending);
                setError(undefined);
                setStatus(conversations.length || pending.length ? "ready" : "empty");
            } catch (cause) {
                if (!current || controller.signal.aborted) return;

                setError(getChatErrorMessage(cause, "Conversations could not be loaded."));
                setStatus("error");
            }
        };

        void load();

        return () => { current = false; controller.abort(); }
    }, [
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
        syncDirectoryCache
    ]);
}
