"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { getChatSession } from "../api/client";
import type { ChatDataStatus } from "../types/types";
import { getChatErrorMessage } from "../utils/errors";
import { markConversationRead } from "../api/conversations";

interface UseConversationReadOptions {
    conversationId: string;
    lastMessageId: string | null;
    enabled: boolean;
    status: ChatDataStatus;
    onRead?: (readThroughAt?: string) => void;
    onError?: (title: string, description?: string, id?: string) => void;
}

export default function useConversationRead({
    conversationId,
    lastMessageId,
    enabled,
    status,
    onRead,
    onError,
}: UseConversationReadOptions) {
    const onReadRef = useRef(onRead);
    const onErrorRef = useRef(onError);
    const [attempt, setAttempt] = useState(0);
    const [error, setError] = useState<string>();
    const attemptedKeyRef = useRef<string | undefined>(undefined);

    useEffect(() => {
        onReadRef.current = onRead;
        onErrorRef.current = onError;
    }, [onRead, onError]);

    useEffect(() => {
        const ready = status === "ready" || status === "empty";

        if (!enabled || !ready) return;

        const readKey = `${conversationId}:${lastMessageId ?? "empty"}`;

        if (attemptedKeyRef.current === readKey) return;

        attemptedKeyRef.current = readKey;

        const controller = new AbortController();
        let isCurrent = true;

        const updateReadState = async () => {
            try {
                const session = await getChatSession();

                if (!isCurrent) return;

                const readThroughAt = await markConversationRead(
                    conversationId,
                    session.accessToken,
                    controller.signal,
                );

                if (!isCurrent) return;

                setError(undefined);
                onReadRef.current?.(readThroughAt);
            } catch (readFailure) {
                if (!isCurrent || controller.signal.aborted) return;

                attemptedKeyRef.current = undefined;

                const messageText = getChatErrorMessage(
                    readFailure,
                    "We couldn't mark this conversation as read.",
                );

                setError(messageText);

                onErrorRef.current?.(
                    "Read status not updated",
                    messageText,
                    `read-error:${conversationId}`,
                );
            }
        };

        void updateReadState();

        return () => {
            isCurrent = false;
            controller.abort();
        };
    }, [attempt, conversationId, enabled, lastMessageId, status]);

    const retry = useCallback(() => {
        attemptedKeyRef.current = undefined;
        setError(undefined);
        setAttempt((current) => current + 1);
    }, []);

    return { error, retry };
}
