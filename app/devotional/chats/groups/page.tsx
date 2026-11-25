"use client";

import { motion } from "framer-motion";
import { useState, useEffect } from "react";

import { getChatTheme } from "../utils";
import { tileListVariants } from "../types/animations";
import { groupTiles, chatMessages, chatSearchItems } from "../data/data";
import type { ChatDataStatus, ChatRoomAction, ChatSearchItem } from "../types/types";
import { Header, ChatFab, ChatRoom, ChatTile, ChatSearch, ChatTileSkeleton, StateView } from "../components";

export default function Groups() {
    const [dataError, setDataError] = useState<string>();
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [dataStatus, setDataStatus] = useState<ChatDataStatus>("loading");
    const [hiddenRoomIds, setHiddenRoomIds] = useState<Set<string>>(new Set());
    const [selectedRoom, setSelectedRoom] = useState<ChatSearchItem | null>(null);

    const handleSelectChat = (item: ChatSearchItem) => {
        setSelectedRoom(item);
        setIsSearchOpen(false);
    };

    const handleSelectRoomById = (roomId: string) => {
        const room = chatSearchItems.find((item) => item.id === roomId);
        if (!room) {
            console.error(`Missing mock group room data for "${roomId}".`);
            return;
        }
        handleSelectChat(room);
    };

    const handleRoomAction = (action: ChatRoomAction, room: ChatSearchItem) => {
        if (action === "report") return;

        setHiddenRoomIds((current) => new Set(current).add(room.id));
        setSelectedRoom(null);
    };

    const visibleGroupTiles = groupTiles.filter((group) => !hiddenRoomIds.has(group.roomId));
    const visibleSearchItems = chatSearchItems.filter((item) => !hiddenRoomIds.has(item.id));

    useEffect(() => {
        void getChatTheme();
        const timer = window.setTimeout(() => {
            setDataStatus(groupTiles.length ? "ready" : "empty");
        }, 900);

        return () => window.clearTimeout(timer);
    }, []);

    const refreshGroups = () => {
        setDataError(undefined);
        setDataStatus("refreshing");
        window.setTimeout(() => {
            setDataStatus(visibleGroupTiles.length ? "ready" : "empty");
        }, 450);
    };

    const retryGroups = () => {
        setDataError(undefined);
        setDataStatus("loading");
        window.setTimeout(() => {
            setDataStatus(visibleGroupTiles.length ? "ready" : "empty");
        }, 650);
    };

    const isLoading = dataStatus === "loading";

    return (
        <div>
            <Header
                back
                heading="Groups"
                onRefreshClick={refreshGroups}
                isRefreshing={dataStatus === "refreshing"}
                onSearchClick={() => setIsSearchOpen(true)}
            />

            {dataStatus === "refreshing" && (
                <StateView status="refreshing" title="Refreshing groups..." compact />
            )}

            {dataStatus === "error" ? (
                <StateView
                    status="error"
                    description={dataError}
                    onRetry={retryGroups}
                />
            ) : isLoading ? (
                visibleGroupTiles.length === 0 ? (
                    <StateView status="loading" title="Loading groups..." />
                ) : (
                    <motion.ul
                        initial="hidden"
                        animate="visible"
                        aria-busy
                        variants={tileListVariants}
                        key="group-skeletons"
                        className="overflow-hidden mt-4 divide-y divide-neutral-900"
                    >
                        {visibleGroupTiles.map((group) => (
                            <ChatTileSkeleton key={group.id} />
                        ))}
                    </motion.ul>
                )
            ) : visibleGroupTiles.length === 0 ? (
                <StateView
                    status="empty"
                    title="No groups yet"
                    description="Groups you join will appear here."
                />
            ) : (
                <motion.ul
                    initial="hidden"
                    animate="visible"
                    aria-busy={dataStatus === "refreshing"}
                    variants={tileListVariants}
                    key="groups"
                    className="overflow-hidden mt-4 divide-y divide-neutral-900"
                >
                    {visibleGroupTiles.map((group) => (
                        <ChatTile
                            id={group.id}
                            key={group.id}
                            roomId={group.roomId}
                            sender={group.sender}
                            unread={group.unread}
                            avatar={group.avatar}
                            groupName={group.name}
                            message={group.lastMessage}
                            isRead={group.unread === 0}
                            timestamp={new Date("2026-11-21T11:50:00")}
                            onSelect={() => handleSelectRoomById(group.roomId)}
                        />
                    ))}
                </motion.ul>
            )}

            <ChatFab type="group" onAction={() => { console.log("Clicked") }} />

            <ChatSearch
                isOpen={isSearchOpen}
                isLoading={isLoading}
                onRetry={retryGroups}
                items={visibleSearchItems}
                onSelect={handleSelectChat}
                onClose={() => setIsSearchOpen(false)}
                isRefreshing={dataStatus === "refreshing"}
                error={dataStatus === "error" ? dataError ?? "Couldn't load conversations." : undefined}
            />

            {selectedRoom && (
                <ChatRoom
                    room={selectedRoom}
                    onRoomAction={handleRoomAction}
                    onClose={() => setSelectedRoom(null)}
                    onSendMessage={(message) => { console.log("Sending:", message) }}
                    messages={chatMessages.filter((message) => message.roomId === selectedRoom.id)}
                />
            )}
        </div>
    );
}
