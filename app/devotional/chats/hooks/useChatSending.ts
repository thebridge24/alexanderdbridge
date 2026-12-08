"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { getChatSession } from "../api/client";
import type { ChatMessage } from "../types/types";
import { toChatMessage } from "../utils/messages";
import { getChatErrorMessage } from "../utils/errors";
import type { ChatMessageSession } from "../api/history";
import { sendConversationMessage } from "../api/messages";

interface UseChatSendingOptions {
    conversationId: string;
    enabled: boolean;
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
    onPending,
    onSent,
    onFailed,
}: UseChatSendingOptions) {
    const [error, setError] = useState<string>();
    const [isSending, setIsSending] = useState(false);
    const controllerRef = useRef<AbortController | null>(null);
    const isSendingRef = useRef(false);

    useEffect(
        () => () => {
            controllerRef.current?.abort();
        },
        [],
    );

    const sendMessage = useCallback(
        async (body: string): Promise<boolean> => {
            const trimmedBody = body.trim();
            if (!enabled || !trimmedBody || isSendingRef.current) return false;

            isSendingRef.current = true;
            setIsSending(true);
            setError(undefined);
            const controller = new AbortController();
            controllerRef.current = controller;
            let pendingId: string | undefined;

            try {
                const session = await getChatSession();
                if (controller.signal.aborted) return false;
                pendingId = `pending:${crypto.randomUUID()}`;
                onPending({
                    id: pendingId,
                    roomId: conversationId,
                    sender: session.currentUser.name,
                    content: trimmedBody,
                    avatar: session.currentUser.avatar,
                    isMine: true,
                    timestamp: new Date(),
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
                isSendingRef.current = false;
                if (!controller.signal.aborted) setIsSending(false);
                if (controllerRef.current === controller) {
                    controllerRef.current = null;
                }
            }
        },
        [conversationId, enabled, onFailed, onPending, onSent],
    );

    return { error, isSending, sendMessage };
}
