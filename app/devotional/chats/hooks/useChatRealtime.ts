"use client";

import { useRef, useEffect } from "react";

import { subscribeToChatRealtime } from "../api/realtime";
import type { ChatRealtimePayload } from "../api/realtime";

interface UseChatRealtimeOptions {
    userId?: string;
    conversationId?: string;
    enabled?: boolean;
    onRequest?: () => void;
    onReconnect?: () => void;
    onMessage?: (payload?: ChatRealtimePayload) => void;
    onReadState?: (payload?: ChatRealtimePayload) => void;
    onConversation?: (payload?: ChatRealtimePayload) => void;
    onMessageDeleted?: (payload?: ChatRealtimePayload) => void;
}

export default function useChatRealtime({
    userId,
    conversationId,
    enabled = true,
    onMessage,
    onReadState,
    onRequest,
    onReconnect,
    onConversation,
    onMessageDeleted,
}: UseChatRealtimeOptions) {
    const callbacksRef = useRef({
        onMessage,
        onRequest,
        onReadState,
        onReconnect,
        onConversation,
        onMessageDeleted,
    });

    useEffect(() => {
        callbacksRef.current = {
            onMessage,
            onRequest,
            onReadState,
            onReconnect,
            onConversation,
            onMessageDeleted,
        };
    }, [
        onMessage,
        onRequest,
        onReadState,
        onReconnect,
        onConversation,
        onMessageDeleted,
    ]);

    useEffect(() => {
        if (!enabled || !userId) return;

        return subscribeToChatRealtime({
            userId,
            conversationId,
            onRequest: () => callbacksRef.current.onRequest?.(),
            onReconnect: () => callbacksRef.current.onReconnect?.(),
            onMessage: (payload) => callbacksRef.current.onMessage?.(payload),
            onReadState: (payload) => callbacksRef.current.onReadState?.(payload),
            onConversation: (payload) => callbacksRef.current.onConversation?.(payload),
            onMessageDeleted: (payload) => callbacksRef.current.onMessageDeleted?.(payload),
            onError: (status, error) => {
                console.error(
                    `Chat realtime subscription ${status}.`,
                    error?.message ?? error,
                );
            },
        });
    }, [conversationId, enabled, userId]);
}
