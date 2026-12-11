"use client";

import { useEffect, useRef } from "react";

import { subscribeToChatRealtime } from "../api/realtime";
import type { ChatRealtimePayload } from "../api/realtime";

interface UseChatRealtimeOptions {
    userId?: string;
    conversationId?: string;
    enabled?: boolean;
    onMessage?: (payload?: ChatRealtimePayload) => void;
    onReadState?: (payload?: ChatRealtimePayload) => void;
    onRequest?: () => void;
    onReconnect?: () => void;
    onConversation?: () => void;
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
        onReadState,
        onRequest,
        onReconnect,
        onConversation,
        onMessageDeleted,
    });

    useEffect(() => {
        callbacksRef.current = {
            onMessage,
            onReadState,
            onRequest,
            onReconnect,
            onConversation,
            onMessageDeleted,
        };
    }, [onMessage, onReadState, onRequest, onReconnect, onConversation, onMessageDeleted]);

    useEffect(() => {
        if (!enabled || !userId) return;

        return subscribeToChatRealtime({
            userId,
            conversationId,
            onMessage: (payload) => callbacksRef.current.onMessage?.(payload),
            onReadState: (payload) => callbacksRef.current.onReadState?.(payload),
            onRequest: () => callbacksRef.current.onRequest?.(),
            onReconnect: () => callbacksRef.current.onReconnect?.(),
            onError: (status, error) => {
                console.error(
                    `Chat realtime subscription ${status}.`,
                    error?.message ?? error,
                );
            },
        });
    }, [conversationId, enabled, userId]);
}
