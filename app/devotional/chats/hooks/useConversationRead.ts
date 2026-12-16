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
    hasUnreadState?: boolean;
    onRead?: (readThroughAt?: string) => void;
    onError?: (title: string, description?: string, id?: string) => void;
}

export default function useConversationRead({
    conversationId,
    lastMessageId,
    enabled,
    status,
    hasUnreadState = false,
    onRead,
    onError,
}: UseConversationReadOptions) {
    const onReadRef = useRef(onRead);
    const [attempt, setAttempt] = useState(0);
    const [error, setError] = useState<string>();
    const attemptedKeyRef = useRef<string | undefined>(undefined);

    useEffect(() => {
        onReadRef.current = onRead;
    }, [onRead]);

    useEffect(() => {
        const readKey = `${conversationId}:${lastMessageId ?? ""}:${hasUnreadState ? "1" : "0"}`;

        if (
            !enabled ||
            !hasUnreadState ||
            (status !== "ready" && status !== "empty") ||
            attemptedKeyRef.current === readKey
        ) {
            return;
        }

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
                // Allow retry on subsequent effect runs if the read endpoint failed
                attemptedKeyRef.current = undefined;
                const messageText = getChatErrorMessage(
                    readFailure,
                    "We couldn't mark this conversation as read.",
                );
                setError(messageText);
                onError?.("Read status not updated", messageText, `read-error:${conversationId}`);
            }
        };

        void updateReadState();

        return () => {
            isCurrent = false;
            controller.abort();
        };
    }, [attempt, conversationId, enabled, hasUnreadState, lastMessageId, status, onError]);

    const retry = useCallback(() => {
        attemptedKeyRef.current = undefined;
        setError(undefined);
        setAttempt((current) => current + 1);
    }, []);

    return { error, retry };
}
