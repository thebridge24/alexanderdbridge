"use client";

import { useEffect, useRef } from "react";

import { subscribeToChatRealtime } from "../api/realtime";

interface UseChatRealtimeOptions {
    userId?: string;
    conversationId?: string;
    enabled?: boolean;
    onMessage?: () => void;
    onReadState?: () => void;
    onRequest?: () => void;
    onReconnect?: () => void;
}

export default function useChatRealtime({
    userId,
    conversationId,
    enabled = true,
    onMessage,
    onReadState,
    onRequest,
    onReconnect,
}: UseChatRealtimeOptions) {
    const callbacksRef = useRef({
        onMessage,
        onReadState,
        onRequest,
        onReconnect,
    });

    useEffect(() => {
        callbacksRef.current = {
            onMessage,
            onReadState,
            onRequest,
            onReconnect,
        };
    }, [onMessage, onReadState, onRequest, onReconnect]);

    useEffect(() => {
        if (!enabled || !userId) return;

        return subscribeToChatRealtime({
            userId,
            conversationId,
            onMessage: () => callbacksRef.current.onMessage?.(),
            onReadState: () => callbacksRef.current.onReadState?.(),
            onRequest: () => callbacksRef.current.onRequest?.(),
            onReconnect: () => callbacksRef.current.onReconnect?.(),
            onError: (status) => {
                console.error(`Chat realtime subscription ${status}.`);
            },
        });
    }, [conversationId, enabled, userId]);
}
