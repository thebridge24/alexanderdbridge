"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { getChatSession } from "../api/client";
import { sortChatMessages } from "../utils/messages";
import { getChatErrorMessage } from "../utils/errors";
import type { ChatDataStatus, ChatMessage } from "../types/types";
import { getCachedChatMessages, isChatMessageCacheFresh } from "../api/cache";
import { fetchLatestChatMessages, type ChatMessageSession } from "../api/history";

export default function useMessageHistory(conversationId: string, enabled: boolean) {
    const messagesRef = useRef<ChatMessage[]>([]);
    const sessionRef = useRef<ChatMessageSession | null>(null);

    const [attempt, setAttempt] = useState(0);
    const [error, setError] = useState<string>();
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [status, setStatus] = useState<ChatDataStatus>("loading");
    const [nextCursor, setNextCursor] = useState<string | null>(null);
    const [session, setSession] = useState<ChatMessageSession | null>(null);

    useEffect(() => { messagesRef.current = messages; }, [messages]);
    useEffect(() => { sessionRef.current = session; }, [session]);

    useEffect(() => {
        if (!enabled) return;

        let current = true;
        const controller = new AbortController();

        const load = async () => {
            setError(undefined);

            try {
                const activeSession = await getChatSession();

                if (!current) return;

                sessionRef.current = activeSession;
                setSession(activeSession);

                const cached = getCachedChatMessages(activeSession.userId, conversationId);

                if (cached) {
                    const sorted = sortChatMessages(cached.messages);

                    setMessages(sorted);
                    setNextCursor(cached.nextCursor);
                    setStatus(sorted.length ? "ready" : "empty");

                    if (attempt === 0 && isChatMessageCacheFresh(cached)) return;
                } else {
                    setMessages([]);
                    setNextCursor(null);
                }

                setStatus(cached?.messages.length ? "refreshing" : "loading");

                const result = await fetchLatestChatMessages(conversationId, activeSession, controller.signal, cached);

                if (!current) return;

                const sorted = sortChatMessages(result.messages);

                setMessages(sorted);
                setNextCursor(result.nextCursor);
                setStatus(sorted.length ? "ready" : "empty");
                setError(undefined);
            } catch (cause) {
                if (!current || controller.signal.aborted) return;

                setError(getChatErrorMessage(cause, "Messages could not be loaded."));
                setStatus("error");
            }
        };

        void load();

        return () => { current = false; controller.abort(); };
    }, [attempt, conversationId, enabled]);

    const retry = useCallback(() => {
        setError(undefined);
        setStatus(messages.length ? "refreshing" : "loading");
        setAttempt((value) => value + 1);
    }, [messages.length]);

    const refreshInBackground = useCallback(() => {
        setError(undefined);
        setAttempt((value) => value + 1);
    }, []);

    return {
        error,
        setError,
        messages,
        setMessages,
        messagesRef,
        status,
        setStatus,
        nextCursor,
        setNextCursor,
        session,
        sessionRef,
        retry,
        refreshInBackground,
    };
}
