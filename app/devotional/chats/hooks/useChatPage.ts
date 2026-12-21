"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, useCallback } from "react";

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

const roomPath = (roomId: string) => `/devotional/chats/${roomId}`;

/** Chat lists and actions. Pass `activeRoomId` on a room page so its unread count stays correct. */
export default function useChatPage(activeRoomId?: string) {
    const router = useRouter();
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const {
        conversations,
        messageRequests,
        currentUserId,
        markConversationReadLocally,
        error,
        isLoading,
        refresh,
        refreshInBackground,
        retry,
        status: dataStatus,
    } = useConversationList(activeRoomId);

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
                ...conversations.map((item) => toSearchItem(item, currentUserId)),
                ...messageRequests.map((request) =>
                    toMessageRequestSearchItem(request, currentUserId),
                ),
            ],
        };
    }, [conversations, currentUserId, messageRequests]);

    const selectChat = useCallback(
        (item: ChatSearchItem) => {
            setIsSearchOpen(false);
            router.push(roomPath(item.id));
        },
        [router],
    );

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
            refreshInBackground();
            router.replace(conversation ? roomPath(conversation.id) : "/devotional/chats/direct");
        },
        [refreshInBackground, router],
    );

    const onConversationRead = useCallback(
        (conversationId: string) => {
            markConversationReadLocally(conversationId);
            refreshInBackground();
        },
        [markConversationReadLocally, refreshInBackground],
    );

    const onConversationStarted = useCallback(
        (result: ChatConversationSummary | { requestSent: true }) => {
            refreshInBackground();
            if (!("requestSent" in result)) {
                router.push(roomPath(result.id));
            }
        },
        [refreshInBackground, router],
    );

    return {
        error,
        dataStatus,
        isLoading,
        isSearchOpen,
        setIsSearchOpen,
        ...items,
        selectChat,
        selectRoomById,
        onMessageRequestResolved,
        onConversationRead,
        onConversationStarted,
        refreshInBackground,
        refresh,
        retry,
    };
}
