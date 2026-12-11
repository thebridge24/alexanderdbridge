"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { getChatSession } from "../api/client";
import type { ChatMessage } from "../types/types";
import { toChatMessage } from "../utils/messages";
import { getChatErrorMessage } from "../utils/errors";
import type { ChatMessageSession } from "../api/history";
import { sendConversationMessage } from "../api/messages";
import { publishConversationRealtime } from "../api/realtime";

interface UseChatSendingOptions {
    conversationId: string;
    enabled: boolean;
    getLatestTimestampMs?: () => number;
    onPending: (message: ChatMessage) => void;
    onSent: (
        message: ChatMessage,
        session: ChatMessageSession,
        pendingId: string,
    ) => void;
    onFailed: (pendingId: string) => void;
}

export default function useChatSending({
    conversationId,
    enabled,
    getLatestTimestampMs,
    onPending,
    onSent,
    onFailed,
}: UseChatSendingOptions) {
    const activeSendCountRef = useRef(0);
    const [error, setError] = useState<string>();
    const [isSending, setIsSending] = useState(false);
    const controllersRef = useRef(new Set<AbortController>());

    useEffect(
        () => () => {
            controllersRef.current.forEach((controller) => controller.abort());
            controllersRef.current.clear();
        },
        [],
    );

    const sendMessage = useCallback(
        async (body: string): Promise<boolean> => {
            const trimmedBody = body.trim();
            if (!enabled || !trimmedBody) return false;

            activeSendCountRef.current += 1;
            setIsSending(true);
            setError(undefined);
            const controller = new AbortController();
            controllersRef.current.add(controller);
            let pendingId: string | undefined;

            try {
                const session = await getChatSession();
                if (controller.signal.aborted) return false;
                pendingId = `pending:${crypto.randomUUID()}`;
                const latestMs = getLatestTimestampMs?.() ?? 0;
                const optimisticTimestamp = new Date(Math.max(Date.now(), latestMs));

                onPending({
                    id: pendingId,
                    roomId: conversationId,
                    sender: session.currentUser.name,
                    content: trimmedBody,
                    avatar: session.currentUser.avatar,
                    isMine: true,
                    timestamp: optimisticTimestamp,
                    deliveryStatus: "sending",
                });

                const sentMessage = await sendConversationMessage(
                    conversationId,
                    trimmedBody,
                    session.accessToken,
                    controller.signal,
                );
                if (controller.signal.aborted) return false;

                onSent(
                    toChatMessage(sentMessage, session.userId),
                    session,
                    pendingId,
                );
                void publishConversationRealtime(
                    conversationId,
                    "message",
                    { message: sentMessage },
                ).catch((error) => {
                    console.error(
                        "Chat realtime message broadcast failed.",
                        error,
                    );
                });
                pendingId = undefined;
                return true;
            } catch (sendFailure) {
                if (controller.signal.aborted) return false;
                if (pendingId) onFailed(pendingId);
                setError(
                    getChatErrorMessage(
                        sendFailure,
                        "The message could not be sent.",
                    ),
                );
                return false;
            } finally {
                activeSendCountRef.current -= 1;
                controllersRef.current.delete(controller);
                if (!controller.signal.aborted) {
                    setIsSending(activeSendCountRef.current > 0);
                }
            }
        },
        [conversationId, enabled, getLatestTimestampMs, onFailed, onPending, onSent],
    );

    return { error, isSending, sendMessage };
}
