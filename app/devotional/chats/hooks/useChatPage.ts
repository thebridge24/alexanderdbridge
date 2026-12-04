"use client";

import { useMemo, useState, useEffect, useCallback } from "react";

import { getChatSession } from "../api/client";
import { fetchConversations } from "../api/conversations";
import type { ChatSearchItem, ChatDataStatus } from "../types/types";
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
    const [attempt, setAttempt] = useState(0);
    const [dataError, setDataError] = useState<string>();
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [dataStatus, setDataStatus] = useState<ChatDataStatus>("loading");
    const [selectedRoom, setSelectedRoom] = useState<ChatSearchItem | null>(null);
    const [conversations, setConversations] = useState<ChatConversationSummary[]>([]);

    const isLoading = dataStatus === "loading";

    useEffect(() => {
        const controller = new AbortController();
        let isCurrent = true;

        const loadConversations = async () => {
            setDataError(undefined);

            try {
                const { accessToken } = await getChatSession();
                const result = await fetchConversations(
                    accessToken,
                    controller.signal,
                );
                if (!isCurrent) return;

                setConversations(result);
                setDataStatus(result.length ? "ready" : "empty");
            } catch (error) {
                if (!isCurrent || controller.signal.aborted) return;
                setDataError(
                    error instanceof Error
                        ? error.message
                        : "Conversations could not be loaded.",
                );
                setDataStatus("error");
            }
        };

        void loadConversations();

        return () => {
            isCurrent = false;
            controller.abort();
        };
    }, [attempt]);

    const directConversations = useMemo(
        () =>
            conversations.filter(
                (conversation): conversation is DirectConversationSummary =>
                    conversation.type === "direct",
            ),
        [conversations],
    );
    const groupConversations = useMemo(
        () =>
            conversations.filter(
                (conversation): conversation is GroupConversationSummary =>
                    conversation.type === "group",
            ),
        [conversations],
    );

    const directChats = useMemo(
        () => directConversations.map(toChatTile),
        [directConversations],
    );
    const groupTiles = useMemo(
        () => groupConversations.map(toGroupTile),
        [groupConversations],
    );
    const groupChats = useMemo(
        () => groupConversations.map(toGroupChatTile),
        [groupConversations],
    );
    const searchItems = useMemo(
        () => conversations.map(toSearchItem),
        [conversations],
    );

    const refresh = useCallback(() => {
        setDataError(undefined);
        setDataStatus(conversations.length ? "refreshing" : "loading");
        setAttempt((current) => current + 1);
    }, [conversations.length]);

    const retry = useCallback(() => {
        setDataError(undefined);
        setDataStatus("loading");
        setAttempt((current) => current + 1);
    }, []);

    const selectChat = useCallback((item: ChatSearchItem) => {
        setSelectedRoom(item);
        setIsSearchOpen(false);
    }, []);

    const selectRoomById = useCallback(
        (roomId: string) => {
            const room = searchItems.find((item) => item.id === roomId);

            if (!room) {
                console.error(`Conversation "${roomId}" was not found in the loaded results.`);
                return;
            }

            selectChat(room);
        },
        [searchItems, selectChat],
    );

    return {
        dataError,
        dataStatus,
        isLoading,
        isSearchOpen,
        setIsSearchOpen,
        selectedRoom,
        setSelectedRoom,
        directChats,
        groupTiles,
        groupChats,
        searchItems,
        selectChat,
        selectRoomById,
        refresh,
        retry,
    };
}
