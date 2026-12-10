"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { getChatSession } from "../api/client";
import { getChatErrorMessage } from "../utils/errors";
import { invalidateChatDirectory } from "../api/cache";
import { respondToMessageRequest } from "../api/requests";
import { publishDirectoryRealtime } from "../api/realtime";
import type {
    MessageRequestResponse,
    ChatConversationSummary,
} from "../types/api";

interface UseMessageRequestOptions {
    requestId?: string;
    requesterId?: string;
    targetId?: string;
    onResolved?: (conversation: ChatConversationSummary | null) => void;
}

export default function useMessageRequest({
    requestId,
    requesterId,
    targetId,
    onResolved,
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
                const directoryUserId =
                    session.userId === requesterId
                        ? targetId
                        : requesterId;
                if (directoryUserId) {
                    void publishDirectoryRealtime(
                        directoryUserId,
                        "request",
                    ).catch((error) => {
                        console.error(
                            "Chat realtime request broadcast failed.",
                            error,
                        );
                    });
                }
                onResolved?.(conversation);
                return true;
            } catch (responseFailure) {
                if (controller.signal.aborted) return false;
                setError(
                    getChatErrorMessage(
                        responseFailure,
                        "The message request could not be updated.",
                    ),
                );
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
        [onResolved, requesterId, requestId, targetId],
    );

    return { error, isResponding, respondingTo, respond };
}
