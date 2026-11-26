"use client";

import { useRef, useState, useEffect } from "react";

import type { ChatSearchItem, ChatRoomAction, ChatDataStatus } from "../types/types";

interface UseChatPageOptions {
    roomIds: string[];
    errorMessage: string;
    searchItems: ChatSearchItem[];
}

export default function useChatPage({
    roomIds,
    searchItems,
    errorMessage,
}: UseChatPageOptions) {
    const timerRef = useRef<number | null>(null);

    const [dataError, setDataError] = useState<string>();
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [dataStatus, setDataStatus] = useState<ChatDataStatus>("loading");
    const [hiddenRoomIds, setHiddenRoomIds] = useState<Set<string>>(new Set());
    const [selectedRoom, setSelectedRoom] = useState<ChatSearchItem | null>(null);
    
    const isLoading = dataStatus === "loading";

    const visibleRoomIds = roomIds.filter(
        (id) => !hiddenRoomIds.has(id)
    );

    const visibleSearchItems = searchItems.filter(
        (item) => !hiddenRoomIds.has(item.id)
    );

    // Initial loading.
    useEffect(() => {
        timerRef.current = window.setTimeout(() => {
            setDataStatus(roomIds.length ? "ready" : "empty");
        }, 900);

        return () => {
            if (timerRef.current) window.clearTimeout(timerRef.current);
        };
    }, [roomIds.length]);

    // Shared refresh and retry logic.
    const updateStatus = (
        status: "refreshing" | "loading",
        delay: number
    ) => {
        if (timerRef.current) window.clearTimeout(timerRef.current);

        setDataError(undefined);
        setDataStatus(status);

        timerRef.current = window.setTimeout(() => {
            setDataStatus(visibleRoomIds.length ? "ready" : "empty");
            timerRef.current = null;
        }, delay);
    };

    const refresh = () => updateStatus("refreshing", 450);
    const retry = () => updateStatus("loading", 650);

    // Select a conversation.
    const selectChat = (item: ChatSearchItem) => {
        setSelectedRoom(item);
        setIsSearchOpen(false);
    };

    const selectRoomById = (roomId: string) => {
        const room = searchItems.find((item) => item.id === roomId);

        if (!room) {
            console.error(`${errorMessage} "${roomId}".`);
            return;
        }

        selectChat(room);
    };

    // Handle conversation actions.
    const handleRoomAction = (
        action: ChatRoomAction,
        room: ChatSearchItem
    ) => {
        if (action === "report") return;

        setHiddenRoomIds((current) => new Set(current).add(room.id));
        setSelectedRoom(null);
    };

    return {
        dataError,
        setDataError,
        dataStatus,
        setDataStatus,
        isLoading,
        isSearchOpen,
        setIsSearchOpen,
        selectedRoom,
        setSelectedRoom,
        hiddenRoomIds,
        visibleRoomIds,
        visibleSearchItems,
        selectChat,
        selectRoomById,
        handleRoomAction,
        refresh,
        retry,
    };
}
