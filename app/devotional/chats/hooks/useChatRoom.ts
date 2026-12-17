"use client";

import {
    useRef,
    useEffect,
    useCallback,
    useLayoutEffect,
} from "react";

interface UseChatRoomOptions {
    messageKey: string;
    messageCount: number;
    loadOlder: () => Promise<number>;
}

export default function useChatRoom({
    loadOlder,
    messageKey,
    messageCount,
}: UseChatRoomOptions) {
    const skipAutoScrollRef = useRef(false);
    const shouldStickToBottomRef = useRef(true);
    const hasInitiallyScrolledRef = useRef(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const messagesContainerRef = useRef<HTMLElement>(null);
    const previousScrollRef = useRef<{ height: number; top: number } | null>(null);

    useEffect(() => {
        if (messageCount === 0) return;

        if (skipAutoScrollRef.current) {
            skipAutoScrollRef.current = false;
            return;
        }

        const shouldScroll =
            !hasInitiallyScrolledRef.current ||
            shouldStickToBottomRef.current;

        hasInitiallyScrolledRef.current = true;

        if (!shouldScroll) return;

        messagesEndRef.current?.scrollIntoView({
            behavior: "auto",
        });
    }, [messageCount, messageKey]);

    useLayoutEffect(() => {
        const previousScroll = previousScrollRef.current;
        const container = messagesContainerRef.current;
        if (!previousScroll || !container) return;

        container.scrollTop =
            previousScroll.top + container.scrollHeight - previousScroll.height;
        previousScrollRef.current = null;
    }, [messageCount]);

    const handleLoadOlder = useCallback(async () => {
        const container = messagesContainerRef.current;
        if (container) {
            previousScrollRef.current = {
                height: container.scrollHeight,
                top: container.scrollTop,
            };
        }
        skipAutoScrollRef.current = true;

        const loadedCount = await loadOlder();
        if (loadedCount === 0) {
            previousScrollRef.current = null;
            skipAutoScrollRef.current = false;
        }
    }, [loadOlder]);

    const handleMessagesScroll = useCallback(() => {
        const container = messagesContainerRef.current;
        if (!container) return;

        const distanceFromBottom =
            container.scrollHeight -
            container.scrollTop -
            container.clientHeight;

        shouldStickToBottomRef.current = distanceFromBottom < 120;
    }, []);

    return {
        messagesEndRef,
        messagesContainerRef,
        handleLoadOlder,
        handleMessagesScroll,
    };
}
