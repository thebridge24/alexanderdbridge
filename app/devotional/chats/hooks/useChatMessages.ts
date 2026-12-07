"use client";

import { useCallback, useEffect, useState } from "react";

import { getChatSession } from "../api/client";
import type { ChatApiMessage } from "../types/api";
import { fetchConversationMessages } from "../api/messages";
import type { ChatDataStatus, ChatMessage } from "../types/types";

function toChatMessage(
    message: ChatApiMessage,
    currentUserId: string,
): ChatMessage {
    return {
        id: message.id,
        roomId: message.conversationId,
        sender: message.sender.displayName,
        content: message.isDeleted ? "This message was deleted." : message.body,
        avatar: message.sender.avatarUrl ?? undefined,
        isMine: message.senderId === currentUserId,
        timestamp: new Date(message.createdAt),
    };
}

export default function useChatMessages(conversationId: string) {
    const [attempt, setAttempt] = useState(0);
    const [error, setError] = useState<string>();
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [status, setStatus] = useState<ChatDataStatus>("loading");

    useEffect(() => {
        const controller = new AbortController();
        let isCurrent = true;

        const loadMessages = async () => {
            setError(undefined);
            setMessages([]);
            setStatus("loading");

            try {
                const { accessToken, userId } = await getChatSession();
                const result = await fetchConversationMessages(
                    conversationId,
                    accessToken,
                    controller.signal,
                );
                if (!isCurrent) return;

                const conversationMessages = result.items
                    .map((message) => toChatMessage(message, userId))
                    .sort(
                        (first, second) =>
                            first.timestamp.getTime() - second.timestamp.getTime(),
                    );
                setMessages(conversationMessages);
                setStatus(conversationMessages.length ? "ready" : "empty");
            } catch (loadError) {
                if (!isCurrent || controller.signal.aborted) return;
                setError(
                    loadError instanceof Error
                        ? loadError.message
                        : "Messages could not be loaded.",
                );
                setStatus("error");
            }
        };

        void loadMessages();

        return () => {
            isCurrent = false;
            controller.abort();
        };
    }, [attempt, conversationId]);

    const retry = useCallback(() => {
        setError(undefined);
        setStatus("loading");
        setAttempt((current) => current + 1);
    }, []);

    return { error, messages, retry, status };
}
