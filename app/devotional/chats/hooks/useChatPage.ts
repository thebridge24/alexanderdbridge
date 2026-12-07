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

        return {
            directChats: direct.map(toChatTile),
            groupChats: groups.map(toGroupChatTile),
            groupTiles: groups.map(toGroupTile),
            searchItems: conversations.map(toSearchItem),
        };
    }, [conversations]);

    const selectChat = useCallback((item: ChatSearchItem) => {
        setSelectedRoom(item);
        setIsSearchOpen(false);
    }, []);

    const selectRoomById = useCallback(
        (roomId: string) => {
            const conversation: ChatConversationSummary | undefined =
                conversations.find((item) => item.id === roomId);
            if (!conversation) {
                console.error(`Conversation "${roomId}" was not found in the loaded results.`);
                return;
            }
            selectChat(toSearchItem(conversation));
        },
        [conversations, selectChat],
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
        refresh,
        retry,
    };
}
