"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { getChatSession } from "../api/client";
import type { ChatDataStatus } from "../types/types";
import { getChatErrorMessage } from "../utils/errors";
import { markConversationRead } from "../api/conversations";
import { publishConversationRealtime } from "../api/realtime";

interface UseConversationReadOptions {
    conversationId: string;
    lastMessageId: string | null;
    enabled: boolean;
    status: ChatDataStatus;
    onRead?: () => void;
}

export default function useConversationRead({
    conversationId,
    lastMessageId,
    enabled,
    status,
    onRead,
}: UseConversationReadOptions) {
    const onReadRef = useRef(onRead);
    const [attempt, setAttempt] = useState(0);
    const [error, setError] = useState<string>();
    const attemptedConversationRef = useRef<string | undefined>(undefined);

    useEffect(() => {
        onReadRef.current = onRead;
    }, [onRead]);

    useEffect(() => {
        if (
            !enabled ||
            (status !== "ready" && status !== "empty") ||
            attemptedConversationRef.current ===
                `${conversationId}:${lastMessageId ?? ""}`
        ) {
            return;
        }

        attemptedConversationRef.current =
            `${conversationId}:${lastMessageId ?? ""}`;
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
                void publishConversationRealtime(
                    conversationId,
                    "read",
                    {
                        readerId: session.userId,
                        readThroughAt,
                    },
                ).catch((error) => {
                    console.error(
                        "Chat realtime read broadcast failed.",
                        error,
                    );
                });
                onReadRef.current?.();
                setError(undefined);
            } catch (readFailure) {
                if (!isCurrent || controller.signal.aborted) return;
                setError(
                    getChatErrorMessage(
                        readFailure,
                        "The conversation could not be marked as read.",
                    ),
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
        attemptedConversationRef.current = undefined;
        setError(undefined);
        setAttempt((current) => current + 1);
    }, []);

    return { error, retry };
}