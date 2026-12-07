"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { fetchConversationMessages } from "../api/messages";
import { getChatSession } from "../api/client";
import type { ChatApiMessage } from "../types/api";
import type { ChatDataStatus, ChatMessage } from "../types/types";

const MESSAGE_CACHE_TTL = 30_000;
const conversationMessageCache = new Map<string, CachedConversationMessages>();

interface CachedConversationMessages {
    messages: ChatMessage[];
    nextCursor: string | null;
    cachedAt: number;
}

interface ChatSession {
    accessToken: string;
    userId: string;
}

function cacheMessages(
    key: string,
    value: CachedConversationMessages,
) {
    conversationMessageCache.delete(key);
    conversationMessageCache.set(key, value);

    if (conversationMessageCache.size > 20) {
        const oldestKey = conversationMessageCache.keys().next().value;
        if (oldestKey) conversationMessageCache.delete(oldestKey);
    }
}

function toChatMessage(
    message: ChatApiMessage,
    currentUserId: string,
): ChatMessage {
    return {
        id: message.id,
        roomId: message.conversationId,
        sender: message.sender.displayName,
        content: message.isDeleted ? "This message was deleted." : message.body,
        avatar: message.sender.avatarUrl ?? undefined,
        isMine: message.senderId === currentUserId,
        timestamp: new Date(message.createdAt),
    };
}

function sortMessages(messages: ChatMessage[]) {
    return messages.sort(
        (first, second) =>
            first.timestamp.getTime() - second.timestamp.getTime(),
    );
}

export default function useChatMessages(conversationId: string) {
    const [attempt, setAttempt] = useState(0);
    const [error, setError] = useState<string>();
    const [olderError, setOlderError] = useState<string>();
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [nextCursor, setNextCursor] = useState<string | null>(null);
    const [isLoadingOlder, setIsLoadingOlder] = useState(false);
    const [status, setStatus] = useState<ChatDataStatus>("loading");
    const sessionRef = useRef<ChatSession | null>(null);
    const loadingOlderRef = useRef(false);
    const olderRequestRef = useRef<AbortController | null>(null);

    useEffect(() => {
        const controller = new AbortController();
        let isCurrent = true;

        const loadMessages = async () => {
            setError(undefined);
            setOlderError(undefined);
            setIsLoadingOlder(false);
            loadingOlderRef.current = false;

            try {
                const session = await getChatSession();
                if (!isCurrent) return;
                sessionRef.current = session;

                const cacheKey = `${session.userId}:${conversationId}`;
                const cached = conversationMessageCache.get(cacheKey);
                if (cached) {
                    setMessages(cached.messages);
                    setNextCursor(cached.nextCursor);
                    const isFresh =
                        Date.now() - cached.cachedAt < MESSAGE_CACHE_TTL;

                    if (isFresh && attempt === 0) {
                        setStatus(cached.messages.length ? "ready" : "empty");
                        return;
                    }

                    setStatus(cached.messages.length ? "refreshing" : "loading");
                } else {
                    setMessages([]);
                    setNextCursor(null);
                    setStatus("loading");
                }

                const result = await fetchConversationMessages(
                    conversationId,
                    session.accessToken,
                    controller.signal,
                );
                if (!isCurrent) return;

                const loadedMessages = sortMessages(
                    result.items.map((message) =>
                        toChatMessage(message, session.userId),
                    ),
                );
                const firstLoadedMessage = loadedMessages[0];
                const mergedMessages = cached && firstLoadedMessage
                    ? (() => {
                        const messagesById = new Map(
                            cached.messages
                                .filter(
                                    (message) =>
                                        message.timestamp.getTime() <
                                        firstLoadedMessage.timestamp.getTime(),
                                )
                                .map((message) => [message.id, message]),
                        );
                        for (const message of loadedMessages) {
                            messagesById.set(message.id, message);
                        }
                        return sortMessages([...messagesById.values()]);
                    })()
                    : loadedMessages;
                const updatedCache = {
                    messages: mergedMessages,
                    nextCursor: result.nextCursor,
                    cachedAt: Date.now(),
                };
                cacheMessages(cacheKey, updatedCache);
                setMessages(updatedCache.messages);
                setNextCursor(updatedCache.nextCursor);
                setStatus(mergedMessages.length ? "ready" : "empty");
            } catch (loadError) {
                if (!isCurrent || controller.signal.aborted) return;
                setError(
                    loadError instanceof Error
                        ? loadError.message
                        : "Messages could not be loaded.",
                );
                setStatus("error");
            }
        };

        void loadMessages();

        return () => {
            isCurrent = false;
            controller.abort();
            olderRequestRef.current?.abort();
        };
    }, [attempt, conversationId]);

    const retry = useCallback(() => {
        setError(undefined);
        setStatus(messages.length ? "refreshing" : "loading");
        setAttempt((current) => current + 1);
    }, [messages.length]);

    const loadOlder = useCallback(async (): Promise<number> => {
        const session = sessionRef.current;
        const cursor = nextCursor;
        if (!session || !cursor || loadingOlderRef.current) return 0;

        loadingOlderRef.current = true;
        setIsLoadingOlder(true);
        setOlderError(undefined);
        const controller = new AbortController();
        olderRequestRef.current = controller;

        try {
            const result = await fetchConversationMessages(
                conversationId,
                session.accessToken,
                controller.signal,
                cursor,
            );
            if (controller.signal.aborted) return 0;

            const olderMessages = result.items.map((message) =>
                toChatMessage(message, session.userId),
            );

            const uniqueMessages = new Map(
                messages.map((message) => [message.id, message]),
            );
            for (const message of olderMessages) {
                uniqueMessages.set(message.id, message);
            }
            const updatedMessages = sortMessages([...uniqueMessages.values()]);
            setMessages(updatedMessages);
            setNextCursor(result.nextCursor);
            const cacheKey = `${session.userId}:${conversationId}`;
            cacheMessages(cacheKey, {
                messages: updatedMessages,
                nextCursor: result.nextCursor,
                cachedAt: Date.now(),
            });
            return olderMessages.length;
        } catch (loadError) {
            if (controller.signal.aborted) return 0;
            setOlderError(
                loadError instanceof Error
                    ? loadError.message
                    : "Older messages could not be loaded.",
            );
            return 0;
        } finally {
            loadingOlderRef.current = false;
            if (!controller.signal.aborted) setIsLoadingOlder(false);
            if (olderRequestRef.current === controller) {
                olderRequestRef.current = null;
            }
        }
    }, [conversationId, messages, nextCursor]);

    return {
        error,
        isLoadingOlder,
        loadOlder,
        messages,
        nextCursor,
        olderError,
        retry,
        status,
    };
}
