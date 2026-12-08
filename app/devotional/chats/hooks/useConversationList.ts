"use client";

import { useState, useEffect, useCallback } from "react";

import { getChatSession } from "../api/client";
import type { ChatDataStatus } from "../types/types";
import { getChatErrorMessage } from "../utils/errors";
import { fetchConversations } from "../api/conversations";
import { fetchMessageRequests } from "../api/requests";
import type {
    ChatMessageRequest,
    ChatConversationSummary,
} from "../types/api";

export default function useConversationList() {
    const [attempt, setAttempt] = useState(0);
    const [error, setError] = useState<string>();
    const [status, setStatus] = useState<ChatDataStatus>("loading");
    const [messageRequests, setMessageRequests] = useState<ChatMessageRequest[]>([]);
    const [conversations, setConversations] = useState<ChatConversationSummary[]>([]);

    useEffect(() => {
        const controller = new AbortController();
        let isCurrent = true;

        const loadConversations = async () => {
            setError(undefined);

            try {
                const { accessToken, userId } = await getChatSession();
                const [result, requests] = await Promise.all([
                    fetchConversations(accessToken, controller.signal),
                    fetchMessageRequests(accessToken, controller.signal),
                ]);
                if (!isCurrent) return;

                setConversations(result);
                const incomingRequests = requests.filter(
                    (request) =>
                        request.status === "pending" &&
                        request.targetId.toLowerCase() === userId.toLowerCase(),
                );
                setMessageRequests(incomingRequests);
                setStatus(
                    result.length || incomingRequests.length ? "ready" : "empty",
                );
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
        setStatus(
            conversations.length || messageRequests.length
                ? "refreshing"
                : "loading",
        );
        setAttempt((current) => current + 1);
    }, [conversations.length, messageRequests.length]);

    const retry = useCallback(() => {
        setError(undefined);
        setStatus("loading");
        setAttempt((current) => current + 1);
    }, []);

    return {
        conversations,
        messageRequests,
        error,
        isLoading: status === "loading",
        refresh,
        retry,
        status,
    };
}
