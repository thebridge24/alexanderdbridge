"use client";

import useChatRealtime from "./useChatRealtime";
import type { ChatMessage } from "../types/types";
import { isChatApiMessage } from "../api/messages";
import type { ChatMessageSession } from "../api/history";
import { toChatMessage, mergeChatMessages } from "../utils/messages";
import { getCachedChatMessages, saveChatMessageCache } from "../api/cache";
import { useCallback, type Dispatch, type RefObject, type SetStateAction } from "react";

interface EventOptions {
    conversationId: string;
    enabled: boolean;
    isGroup: boolean;
    refresh: () => void;
    session?: ChatMessageSession | null;
    sessionRef: RefObject<ChatMessageSession | null>;
    setMessages: Dispatch<SetStateAction<ChatMessage[]>>;
}

export default function useMessageEvents({
    conversationId,
    enabled,
    isGroup,
    session,
    sessionRef,
    setMessages,
    refresh,
}: EventOptions) {
    const onMessage = useCallback((payload?: { message?: unknown }) => {
        const activeSession = sessionRef.current;

        if (activeSession && payload?.message && isChatApiMessage(payload.message)) {
            const incoming = toChatMessage(payload.message, activeSession.userId);

            setMessages((current) => mergeChatMessages(current, [incoming], { sort: true }));

            const cached = getCachedChatMessages(activeSession.userId, conversationId);

            saveChatMessageCache(activeSession.userId, conversationId, {
                messages: mergeChatMessages(cached?.messages ?? [], [incoming], { sort: true }),
                nextCursor: cached?.nextCursor ?? null,
                cachedAt: Date.now(),
            });

            if (incoming.isMine) return;
        }

        refresh();
    }, [conversationId, refresh, sessionRef, setMessages]);

    const onRead = useCallback((payload?: { readerId?: string; readThroughAt?: string }) => {
        const readerId = payload?.readerId;
        const activeSession = sessionRef.current;
        const readThroughAt = payload?.readThroughAt;

        if (activeSession && !isGroup && readerId && readerId !== activeSession.userId && readThroughAt) {
            const readTime = Date.parse(readThroughAt);

            setMessages((current) => current.map((message) =>
                message.isMine && message.timestamp.getTime() <= readTime
                    ? { ...message, deliveryStatus: "read" } : message,
            ));
        }

        refresh();
    }, [isGroup, refresh, sessionRef, setMessages]);

    const onDeleted = useCallback((payload?: { messageId?: string; message?: unknown }) => {
        const deletedId = payload?.messageId ?? (
            payload?.message && typeof payload.message === "object" && "id" in payload.message &&
                typeof payload.message.id === "string" ? payload.message.id : undefined
        );

        if (deletedId) {
            setMessages((current) => {
                const activeSession = sessionRef.current;
                const cached = activeSession && getCachedChatMessages(activeSession.userId, conversationId);
                const next = current.map((item) => item.id === deletedId
                    ? { ...item, content: "This message was deleted." } : item);

                if (activeSession && cached) {
                    saveChatMessageCache(activeSession.userId, conversationId, {
                        ...cached,
                        messages: mergeChatMessages(cached.messages, next, { sort: true }),
                    });
                }

                return next;
            });
        }

        refresh();
    }, [conversationId, refresh, sessionRef, setMessages]);

    useChatRealtime({
        userId: session?.userId,
        conversationId,
        enabled,
        onMessage,
        onReadState: onRead,
        onReconnect: refresh,
        onMessageDeleted: onDeleted,
    });
}
