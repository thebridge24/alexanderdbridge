"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { getChatSession } from "../api/client";
import { markConversationRead } from "../api/conversations";
import { getChatErrorMessage } from "../utils/errors";
import type { ChatDataStatus } from "../types/types";

interface UseConversationReadOptions {
    conversationId: string;
    enabled: boolean;
    status: ChatDataStatus;
    onRead?: () => void;
}

export default function useConversationRead({
    conversationId,
    enabled,
    status,
    onRead,
}: UseConversationReadOptions) {
    const [attempt, setAttempt] = useState(0);
    const [error, setError] = useState<string>();
    const attemptedConversationRef = useRef<string>();

    useEffect(() => {
        if (
            !enabled ||
            (status !== "ready" && status !== "empty") ||
            attemptedConversationRef.current === conversationId
        ) {
            return;
        }

        attemptedConversationRef.current = conversationId;
        const controller = new AbortController();
        let isCurrent = true;

        const updateReadState = async () => {
            try {
                const session = await getChatSession();
                await markConversationRead(
                    conversationId,
                    session.accessToken,
                    controller.signal,
                );
                if (!isCurrent) return;
                setError(undefined);
                onRead?.();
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
    }, [attempt, conversationId, enabled, onRead, status]);

    const retry = useCallback(() => {
        attemptedConversationRef.current = undefined;
        setError(undefined);
        setAttempt((current) => current + 1);
    }, []);

    return { error, retry };
}