"use client";

import { useCallback, useMemo, useState } from "react";

import type { ChatSearchItem } from "../types/types";
import useConversationList from "./useConversationList";
import {
    toChatTile,
    toGroupTile,
    toSearchItem,
    toGroupChatTile,
} from "../utils/conversations";
import {
    toMessageRequestTile,
    toMessageRequestSearchItem,
} from "../utils/requests";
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
        markConversationReadLocally,
        error: dataError,
        isLoading,
        refresh,
        retry,
        status: dataStatus,
    } = useConversationList();

    const items = useMemo(() => {
        const direct = conversations.filter(
            (item): item is DirectConversationSummary => item.type === "direct",
        );
        const groups = conversations.filter(
            (item): item is GroupConversationSummary => item.type === "group",
        );
        const requestTiles = messageRequests.map(toMessageRequestTile);

        return {
            directChats: [...direct.map(toChatTile), ...requestTiles].sort(
                (first, second) =>
                    second.timestamp.getTime() - first.timestamp.getTime(),
            ),
            groupChats: groups.map(toGroupChatTile),
            groupTiles: groups.map(toGroupTile),
            searchItems: [
                ...conversations.map(toSearchItem),
                ...messageRequests.map(toMessageRequestSearchItem),
            ],
        };
    }, [conversations, messageRequests]);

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
            refresh();
        },
        [refresh],
    );

    const onConversationRead = useCallback(
        (conversationId: string) => {
            markConversationReadLocally(conversationId);
        },
        [markConversationReadLocally],
    );

    const onConversationStarted = useCallback(
        (result: ChatConversationSummary | { requestSent: true }) => {
            refresh();
            if (!("requestSent" in result)) {
                setSelectedRoom(toSearchItem(result));
            }
        },
        [refresh],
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
