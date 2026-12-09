"use client";

import { useEffect, useState } from "react";

import { getChatSession } from "../api/client";
import { fetchConversationReadThrough } from "../api/readReceipts";
import type { ChatDataStatus } from "../types/types";
import { getChatErrorMessage } from "../utils/errors";

interface UseReadReceiptsOptions {
    conversationId: string;
    enabled: boolean;
    status: ChatDataStatus;
}

export default function useReadReceipts({
    conversationId,
    enabled,
    status,
}: UseReadReceiptsOptions) {
    const [readThroughAt, setReadThroughAt] = useState<string | null>(null);
    const [error, setError] = useState<string>();

    useEffect(() => {
        if (!enabled || (status !== "ready" && status !== "empty")) return;

        const controller = new AbortController();
        let isCurrent = true;
        let isPolling = false;

        const poll = async () => {
            if (isPolling || document.visibilityState !== "visible") return;
            isPolling = true;

            try {
                const session = await getChatSession();
                const timestamp = await fetchConversationReadThrough(
                    conversationId,
                    session.accessToken,
                    controller.signal,
                );
                if (!isCurrent) return;
                setReadThroughAt(timestamp);
                setError(undefined);
            } catch (pollError) {
                if (!isCurrent || controller.signal.aborted) return;
                setError(
                    getChatErrorMessage(
                        pollError,
                        "Read receipts could not be refreshed.",
                    ),
                );
            } finally {
                isPolling = false;
            }
        };

        void poll();
        const interval = window.setInterval(() => void poll(), 2_500);

        return () => {
            isCurrent = false;
            controller.abort();
            window.clearInterval(interval);
        };
    }, [conversationId, enabled, status]);

    return { readThroughAt, error };
}
