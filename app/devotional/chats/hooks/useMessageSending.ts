"use client";

import { useCallback, type RefObject, type Dispatch, type SetStateAction } from "react";

import useChatSending from "./useChatSending";
import { cacheSentChatMessage } from "../api/cache";
import type { ChatMessageSession } from "../api/history";
import type { ChatDataStatus, ChatMessage, ToastErrorFn } from "../types/types";
import { mergeChatMessages, replacePendingChatMessage, sortChatMessages } from "../utils/messages";

interface SendingOptions {
    conversationId: string;
    enabled: boolean;
    onError?: ToastErrorFn;
    messagesRef: RefObject<ChatMessage[]>;
    setMessages: Dispatch<SetStateAction<ChatMessage[]>>;
    setNextCursor: Dispatch<SetStateAction<string | null>>;
    setError: Dispatch<SetStateAction<string | undefined>>;
    setStatus: Dispatch<SetStateAction<ChatDataStatus>>;
}

export default function useMessageSending(options: SendingOptions) {
    const {
        conversationId,
        enabled,
        onError,
        messagesRef,
        setMessages,
        setNextCursor,
        setError,
        setStatus
    } = options;

    const latestTimestamp = useCallback(() => messagesRef.current.reduce(
        (latest, message) => Math.max(latest, message.timestamp.getTime()), 0,
    ), [messagesRef]);

    const onPending = useCallback((message: ChatMessage) => {
        setMessages((current) => mergeChatMessages(current, [message], { sort: true }));
    }, [setMessages]);

    const onFailed = useCallback((pendingId: string) => {
        setMessages((current) => current.filter((message) => message.id !== pendingId));
    }, [setMessages]);

    const onSent = useCallback((
        message: ChatMessage,
        session: ChatMessageSession,
        pendingId: string
    ) => {
        const cached = cacheSentChatMessage(session.userId, conversationId, message, pendingId);

        setMessages((current) => sortChatMessages(replacePendingChatMessage(current, pendingId, message)));
        setNextCursor(cached.nextCursor);
        setError(undefined);
        setStatus("ready");
    }, [conversationId, setError, setMessages, setNextCursor, setStatus]);

    return useChatSending({
        conversationId,
        enabled,
        onError,
        getLatestTimestampMs: latestTimestamp,
        onPending,
        onSent,
        onFailed,
    });
}
