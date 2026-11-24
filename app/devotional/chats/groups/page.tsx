"use client";

import { motion } from "framer-motion";
import { useState, useEffect } from "react";

import { getChatTheme } from "../utils";
import { tileListVariants } from "../types/animations";
import type { ChatRoomAction, ChatSearchItem } from "../types/types";
import { groupTiles, chatMessages, chatSearchItems } from "../data/data";
import { Header, ChatRoom, ChatTile, ChatSearch, ChatTileSkeleton } from "../components";

export default function Groups() {
    const [isLoading, setIsLoading] = useState(true);
    const [isSearchOpen, setIsSearchOpen] = useState(false);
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
        const timer = window.setTimeout(() => setIsLoading(false), 900);

        return () => window.clearTimeout(timer);
    }, []);

    return (
        <div>
            <Header back heading="Groups" onSearchClick={() => setIsSearchOpen(true)} />

            <motion.ul
                initial="hidden"
                animate="visible"
                aria-busy={isLoading}
                variants={tileListVariants}
                key={isLoading ? "group-skeletons" : "groups"}
                className="overflow-hidden mt-4 divide-y divide-neutral-900"
            >
                {isLoading
                    ? visibleGroupTiles.map((group) => (
                        <ChatTileSkeleton key={group.id} />
                    ))
                    : visibleGroupTiles.map((group) => (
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

            <ChatSearch
                isOpen={isSearchOpen}
                isLoading={isLoading}
                items={visibleSearchItems}
                onSelect={handleSelectChat}
                onClose={() => setIsSearchOpen(false)}
            />

            {selectedRoom && (
                <ChatRoom
                    room={selectedRoom}
                    onClose={() => setSelectedRoom(null)}
                    onRoomAction={handleRoomAction}
                    messages={chatMessages.filter((message) => message.roomId === selectedRoom.id)}
                    onSendMessage={(message) => {
                        console.log("Sending:", message);
                    }}
                />
            )}
        </div>
    );
}
