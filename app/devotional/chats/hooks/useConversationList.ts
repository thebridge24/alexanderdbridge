"use client";

import { useState, useEffect, useCallback } from "react";

import { getChatSession } from "../api/client";
import type { ChatDataStatus } from "../types/types";
import { getChatErrorMessage } from "../utils/errors";
import { fetchConversations } from "../api/conversations";
import type { ChatConversationSummary } from "../types/api";

export default function useConversationList() {
    const [attempt, setAttempt] = useState(0);
    const [error, setError] = useState<string>();
    const [status, setStatus] = useState<ChatDataStatus>("loading");
    const [conversations, setConversations] = useState<ChatConversationSummary[]>([]);

    useEffect(() => {
        const controller = new AbortController();
        let isCurrent = true;

        const loadConversations = async () => {
            setError(undefined);

            try {
                const { accessToken } = await getChatSession();
                const result = await fetchConversations(
                    accessToken,
                    controller.signal,
                );
                if (!isCurrent) return;

                setConversations(result);
                setStatus(result.length ? "ready" : "empty");
            } catch (loadError) {
                if (!isCurrent || controller.signal.aborted) return;
                setError(
                    getChatErrorMessage(
                        loadError,
                        "Conversations could not be loaded.",
                    ),
                );
                setStatus("error");
            }
        };

        void loadConversations();

        return () => {
            isCurrent = false;
            controller.abort();
        };
    }, [attempt]);

    const refresh = useCallback(() => {
        setError(undefined);
        setStatus(conversations.length ? "refreshing" : "loading");
        setAttempt((current) => current + 1);
    }, [conversations.length]);

    const retry = useCallback(() => {
        setError(undefined);
        setStatus("loading");
        setAttempt((current) => current + 1);
    }, []);

    return {
        conversations,
        error,
        isLoading: status === "loading",
        refresh,
        retry,
        status,
    };
}
