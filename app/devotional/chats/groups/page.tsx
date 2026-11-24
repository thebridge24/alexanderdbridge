"use client";

import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { ChatSearchItem } from "../types/types";
import { tileListVariants } from "../types/animations";
import { groupTiles, chatMessages, chatSearchItems } from "../data/data";
import { Header, ChatRoom, ChatTile, ChatSearch, ChatTileSkeleton } from "../components";

export default function Groups() {
    const [isLoading, setIsLoading] = useState(true);
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [selectedRoom, setSelectedRoom] = useState<ChatSearchItem | null>(null);

    const handleSelectChat = (item: ChatSearchItem) => {
        setSelectedRoom(item);
    };

    useEffect(() => {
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
                    ? groupTiles.map((group) => (
                        <ChatTileSkeleton key={group.id} />
                    ))
                    : groupTiles.map((group) => (
                        <ChatTile
                            id={group.id}
                            key={group.id}
                            sender={group.sender}
                            unread={group.unread}
                            avatar={group.avatar}
                            groupName={group.name}
                            message={group.lastMessage}
                            isRead={group.unread === 0}
                            timestamp={new Date("2026-11-21T11:50:00")}
                        />
                    ))}
            </motion.ul>

            <ChatSearch
                isOpen={isSearchOpen}
                isLoading={isLoading}
                items={chatSearchItems}
                onSelect={handleSelectChat}
                onClose={() => setIsSearchOpen(false)}
            />

            {selectedRoom && (
                <ChatRoom
                    room={selectedRoom}
                    onClose={() => setSelectedRoom(null)}
                    messages={chatMessages.filter((message) =>
                        ["msg-1", "msg-2", "msg-3", "msg-4", "msg-5", "msg-6"].includes(message.id)
                    )}
                    onSendMessage={(message) => {
                        console.log("Sending:", message);
                    }}
                />
            )}
        </div>
    );
}
