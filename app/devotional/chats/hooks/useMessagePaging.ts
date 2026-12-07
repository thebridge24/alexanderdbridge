"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import type { ChatMessage } from "../types/types";
import { getChatErrorMessage } from "../utils/errors";
import {
    fetchOlderChatMessages,
    type ChatMessageSession,
} from "../api/history";

interface UseMessagePagingOptions {
    conversationId: string;
    nextCursor: string | null;
    currentMessages: ChatMessage[];
    session: ChatMessageSession | null;
    setMessages: (messages: ChatMessage[]) => void;
    setNextCursor: (cursor: string | null) => void;
}

export default function useMessagePaging({
    conversationId,
    currentMessages,
    nextCursor,
    session,
    setMessages,
    setNextCursor,
}: UseMessagePagingOptions) {
    const [error, setError] = useState<string>();
    const [isLoading, setIsLoading] = useState(false);
    const requestRef = useRef<AbortController | null>(null);
    const isLoadingRef = useRef(false);

    useEffect(
        () => () => {
            requestRef.current?.abort();
        },
        [],
    );

    const loadOlder = useCallback(async () => {
        if (!session || !nextCursor || isLoadingRef.current) return 0;

        isLoadingRef.current = true;
        setIsLoading(true);
        setError(undefined);
        const controller = new AbortController();
        requestRef.current = controller;

        try {
            const result = await fetchOlderChatMessages(
                conversationId,
                session,
                nextCursor,
                currentMessages,
                controller.signal,
            );
            if (controller.signal.aborted) return 0;

            setMessages(result.messages);
            setNextCursor(result.nextCursor);
            return Math.max(0, result.messages.length - currentMessages.length);
        } catch (loadError) {
            if (controller.signal.aborted) return 0;
            setError(
                getChatErrorMessage(
                    loadError,
                    "Older messages could not be loaded.",
                ),
            );
            return 0;
        } finally {
            isLoadingRef.current = false;
            if (!controller.signal.aborted) setIsLoading(false);
            if (requestRef.current === controller) requestRef.current = null;
        }
    }, [
        conversationId,
        currentMessages,
        nextCursor,
        session,
        setMessages,
        setNextCursor,
    ]);

    return { error, isLoading, loadOlder };
}
