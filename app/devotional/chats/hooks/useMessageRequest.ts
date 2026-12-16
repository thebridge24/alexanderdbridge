"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { ToastOptions } from "../types/types";
import { getChatSession } from "../api/client";
import { getChatErrorMessage } from "../utils/errors";
import { invalidateChatDirectory } from "../api/cache";
import { respondToMessageRequest } from "../api/requests";
import type { MessageRequestResponse, ChatConversationSummary } from "../types/api";

interface UseMessageRequestOptions {
    requestId?: string;
    onError?: (title: string, description?: string, options?: ToastOptions) => void;
    onSuccess?: (title: string, description?: string, id?: string) => void;
    onResolved?: (conversation: ChatConversationSummary | null) => void;
}

export default function useMessageRequest({
    requestId,
    onResolved,
    onError,
    onSuccess
}: UseMessageRequestOptions) {
    const isRespondingRef = useRef(false);
    const [error, setError] = useState<string>();
    const [isResponding, setIsResponding] = useState(false);
    const controllerRef = useRef<AbortController | null>(null);
    const [respondingTo, setRespondingTo] = useState<MessageRequestResponse | null>(null);

    useEffect(
        () => () => {
            controllerRef.current?.abort();
        },
        [],
    );

    const respond = useCallback(
        async (status: MessageRequestResponse): Promise<boolean> => {
            if (!requestId || isRespondingRef.current) return false;

            isRespondingRef.current = true;
            setIsResponding(true);
            setRespondingTo(status);
            setError(undefined);
            const controller = new AbortController();
            controllerRef.current = controller;

            try {
                const session = await getChatSession();
                const conversation = await respondToMessageRequest(
                    requestId,
                    status,
                    session.accessToken,
                    controller.signal,
                );
                if (controller.signal.aborted) return false;

                invalidateChatDirectory(session.userId);
                onResolved?.(conversation);
                onSuccess?.(
                    status === "accepted" ? "Message request accepted" : "Message request declined",
                    status === "accepted"
                        ? "You can now chat directly in this conversation."
                        : "The request has been removed.",
                    `request-status:${requestId}`,
                );
                return true;
            } catch (responseFailure) {
                if (controller.signal.aborted) return false;
                const messageText = getChatErrorMessage(
                    responseFailure,
                    "The message request could not be updated. Please try again.",
                );
                setError(messageText);
                onError?.("Request update failed", messageText, {
                    id: `request-error:${requestId}`,
                });
                return false;
            } finally {
                isRespondingRef.current = false;
                if (!controller.signal.aborted) setIsResponding(false);
                if (!controller.signal.aborted) setRespondingTo(null);
                if (controllerRef.current === controller) {
                    controllerRef.current = null;
                }
            }
        },
        [onError, onResolved, onSuccess, requestId],
    );

    return { error, isResponding, respondingTo, respond };
}
