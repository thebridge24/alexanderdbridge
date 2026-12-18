"use client";

import { useCallback, useEffect, useRef } from "react";
import { type Dispatch, type RefObject, type SetStateAction } from "react";

import { invalidateChatDirectory } from "../api/cache";
import type { ChatConversationSummary } from "../types/api";
import { subscribeToChatRealtime, type ChatRealtimePayload } from "../api/realtime";

interface RealtimeOptions {
    userId: string;
    refresh: () => void;
    activeConversationId?: string;
    userIdRef: RefObject<string | null>;
    recentlyReadAtRef: RefObject<Map<string, number>>;
    syncDirectoryCache: (items: ChatConversationSummary[]) => void;
    setConversations: Dispatch<SetStateAction<ChatConversationSummary[]>>;
}

function sortRecent(items: ChatConversationSummary[]) {
    return [...items].sort((a, b) =>
        Date.parse(b.updatedAt) - Date.parse(a.updatedAt));
}

export default function useConversationRealtime({
    userId,
    refresh,
    userIdRef,
    setConversations,
    recentlyReadAtRef,
    syncDirectoryCache,
    activeConversationId,
}: RealtimeOptions) {
    const seenReads = useRef(new Set<string>());
    const seenMessages = useRef(new Set<string>());
    const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

    const scheduleRefresh = useCallback(() => {
        if (timer.current) clearTimeout(timer.current);

        timer.current = setTimeout(refresh, 150);
    }, [refresh]);

    const applyMessage = useCallback((payload?: ChatRealtimePayload) => {
        const message = payload?.message;
        const conversationId = payload?.conversationId ?? message?.conversationId;

        if (!message || !conversationId || seenMessages.current.has(message.id)) return;

        seenMessages.current.add(message.id);

        if (seenMessages.current.size > 500) seenMessages.current.clear();

        const isViewing = activeConversationId === conversationId;

        if (isViewing) recentlyReadAtRef.current.set(conversationId, Date.now());

        setConversations((current) => {
            const next = current.map((item) => {
                if (item.id !== conversationId) return item;

                const keepUnreadZero = message.senderId === userIdRef.current || isViewing;

                return {
                    ...item,
                    updatedAt: message.createdAt,
                    unreadCount: keepUnreadZero ? 0 : item.unreadCount + 1,
                    lastMessage: {
                        id: message.id,
                        body: message.body,
                        isRead: message.isRead,
                        senderId: message.senderId,
                        createdAt: message.createdAt,
                        readByCount: message.readByCount,
                        recipientCount: message.recipientCount,
                    },
                };
            });

            const sorted = sortRecent(next);
            syncDirectoryCache(sorted);

            return sorted;
        });
    }, [activeConversationId, recentlyReadAtRef, setConversations, syncDirectoryCache, userIdRef]);

    const applyRead = useCallback((payload?: ChatRealtimePayload) => {
        const conversationId = payload?.conversationId;
        const readThroughAt = payload?.readThroughAt ?? payload?.message?.createdAt;
        const readerId = payload?.readerId ?? payload?.requesterId ?? payload?.targetId;

        if (!readerId || !readThroughAt || !conversationId) return;

        const key = `${conversationId}:${readerId}:${readThroughAt}`;

        if (seenReads.current.has(key)) return;

        seenReads.current.add(key);

        if (seenReads.current.size > 500) seenReads.current.clear();
        if (readerId === userIdRef.current) recentlyReadAtRef.current.set(conversationId, Date.now());

        setConversations((current) => {
            const next = current.map((item) => {
                if (item.id !== conversationId) return item;
                if (readerId === userIdRef.current) return { ...item, unreadCount: 0 };

                const last = item.lastMessage;

                if (!last || Date.parse(last.createdAt) > Date.parse(readThroughAt)) return item;

                const readByCount = Math.min(last.recipientCount, last.readByCount + 1);

                return {
                    ...item,
                    lastMessage: {
                        ...last,
                        readByCount,
                        isRead: readByCount === last.recipientCount
                    }
                };
            });

            syncDirectoryCache(next);

            return next;
        });
    }, [recentlyReadAtRef, setConversations, syncDirectoryCache, userIdRef]);

    useEffect(() => {
        if (!userId) return;

        return subscribeToChatRealtime({
            userId,
            onReconnect: refresh,
            onReadState: applyRead,
            onMessage: applyMessage,
            onRequest: scheduleRefresh,
            onConversation: (payload) => {
                if (payload?.conversationId) invalidateChatDirectory(userIdRef.current ?? "");

                scheduleRefresh();
            },
        });
    }, [userId, userIdRef, applyMessage, applyRead, scheduleRefresh, refresh]);

    useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
}
