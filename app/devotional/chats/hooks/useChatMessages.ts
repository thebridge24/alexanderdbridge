"use client";

import useMessageEvents from "./useMessageEvents";
import useMessagePaging from "./useMessagePaging";
import type { ToastErrorFn } from "../types/types";
import useMessageHistory from "./useMessageHistory";
import useMessageSending from "./useMessageSending";

export default function useChatMessages(
    conversationId: string,
    enabled = true,
    isGroup = false,
    onError?: ToastErrorFn,
) {
    const history = useMessageHistory(conversationId, enabled);

    const sending = useMessageSending({
        conversationId, enabled, onError,
        messagesRef: history.messagesRef,
        setMessages: history.setMessages,
        setNextCursor: history.setNextCursor,
        setError: history.setError,
        setStatus: history.setStatus,
    });

    useMessageEvents({
        conversationId, enabled, isGroup,
        session: history.session,
        sessionRef: history.sessionRef,
        setMessages: history.setMessages,
        refresh: history.refreshInBackground,
    });

    const paging = useMessagePaging({
        conversationId,
        currentMessages: history.messages,
        nextCursor: history.nextCursor,
        session: history.session,
        onError,
        setMessages: history.setMessages,
        setNextCursor: history.setNextCursor,
    });

    return {
        error: enabled ? history.error : undefined,
        sendError: sending.error,
        isSending: sending.isSending,
        sendMessage: sending.sendMessage,
        isLoadingOlder: paging.isLoading,
        loadOlder: paging.loadOlder,
        messages: enabled ? history.messages : [],
        nextCursor: enabled ? history.nextCursor : null,
        olderError: paging.error,
        currentUser: history.session?.currentUser,
        refreshInBackground: history.refreshInBackground,
        retry: history.retry,
        status: enabled ? history.status : "ready",
    };
}
