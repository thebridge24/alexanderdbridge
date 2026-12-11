"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import useChatRealtime from "./useChatRealtime";
import type { ChatSearchItem } from "../types/types";
import useConversationList from "./useConversationList";
import {
    toMessageRequestTile,
    toMessageRequestSearchItem,
} from "../utils/requests";
import {
    toChatTile,
    toGroupTile,
    toSearchItem,
    toGroupChatTile,
} from "../utils/conversations";
import type {
    ChatConversationSummary,
    GroupConversationSummary,
    DirectConversationSummary,
} from "../types/api";

export default function useChatPage() {
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [selectedRoom, setSelectedRoom] = useState<ChatSearchItem | null>(null);
    const {
        conversations,
        messageRequests,
        currentUserId,
        markConversationReadLocally,
        applyRealtimeMessage,
        applyRealtimeRead,
        error: dataError,
        isLoading,
        refresh,
        refreshInBackground,
        retry,
        status: dataStatus,
    } = useConversationList();

    const directoryRefreshTimerRef =
        useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    const scheduleDirectoryRefresh = useCallback(() => {
        if (directoryRefreshTimerRef.current) {
            clearTimeout(directoryRefreshTimerRef.current);
        }
        directoryRefreshTimerRef.current = setTimeout(() => {
            refreshInBackground();
        }, 150);
    }, [refreshInBackground]);

    useEffect(
        () => () => {
            if (directoryRefreshTimerRef.current) {
                clearTimeout(directoryRefreshTimerRef.current);
            }
        },
        [],
    );

    useChatRealtime({
        userId: currentUserId,
        enabled: Boolean(currentUserId),
        onMessage: (payload) => {
            applyRealtimeMessage(payload);
            scheduleDirectoryRefresh();
        },
        onReadState: (payload) => {
            applyRealtimeRead(payload);
            scheduleDirectoryRefresh();
        },
        onRequest: scheduleDirectoryRefresh,
        onReconnect: refreshInBackground,
        onConversation: scheduleDirectoryRefresh,
    });

    const items = useMemo(() => {
        const direct = conversations.filter(
            (item): item is DirectConversationSummary => item.type === "direct",
        );
        const groups = conversations.filter(
            (item): item is GroupConversationSummary => item.type === "group",
        );
        const requestTiles = messageRequests.map((request) =>
            toMessageRequestTile(request, currentUserId),
        );

        return {
            directChats: [
                ...direct.map((item) => toChatTile(item, currentUserId)),
                ...requestTiles,
            ].sort(
                (first, second) =>
                    second.timestamp.getTime() - first.timestamp.getTime(),
            ),
            groupChats: groups.map((item) =>
                toGroupChatTile(item, currentUserId),
            ),
            groupTiles: groups.map((item) =>
                toGroupTile(item, currentUserId),
            ),
            searchItems: [
                ...conversations.map(toSearchItem),
                ...messageRequests.map((request) =>
                    toMessageRequestSearchItem(request, currentUserId),
                ),
            ],
        };
    }, [conversations, currentUserId, messageRequests]);

    const selectChat = useCallback((item: ChatSearchItem) => {
        setSelectedRoom(item);
        setIsSearchOpen(false);
    }, []);

    const selectRoomById = useCallback(
        (roomId: string) => {
            const room = items.searchItems.find((item) => item.id === roomId);
            if (!room) {
                console.error(`Chat room "${roomId}" was not found in the loaded results.`);
                return;
            }
            selectChat(room);
        },
        [items.searchItems, selectChat],
    );

    const onMessageRequestResolved = useCallback(
        (conversation: ChatConversationSummary | null) => {
            setSelectedRoom(conversation ? toSearchItem(conversation) : null);
            refreshInBackground();
        },
        [refreshInBackground],
    );

    const onConversationRead = useCallback(
        (conversationId: string) => {
            markConversationReadLocally(conversationId);
            setSelectedRoom((current) =>
                current?.id === conversationId
                    ? { ...current, unreadCount: 0 }
                    : current,
            );
            refreshInBackground();
        },
        [markConversationReadLocally, refreshInBackground],
    );

    const onConversationStarted = useCallback(
        (result: ChatConversationSummary | { requestSent: true }) => {
            refreshInBackground();
            if (!("requestSent" in result)) {
                setSelectedRoom(toSearchItem(result));
            }
        },
        [refreshInBackground],
    );

    return {
        dataError,
        dataStatus,
        isLoading,
        isSearchOpen,
        setIsSearchOpen,
        selectedRoom,
        setSelectedRoom,
        ...items,
        selectChat,
        selectRoomById,
        onMessageRequestResolved,
        onConversationRead,
        onConversationStarted,
        refresh,
        retry,
    };
}
