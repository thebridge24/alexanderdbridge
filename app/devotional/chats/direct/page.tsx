"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { LuChevronRight } from "react-icons/lu";
import type { ChatSearchItem } from "../types/types";
import { tileListVariants } from "../types/animations";
import { chatTiles, groupTiles, chatMessages, chatSearchItems } from "../data/data";
import { Header, ChatRoom, ChatTile, GroupTile, ChatSearch, ChatTileSkeleton, GroupTileSkeleton } from "../components";


export default function Direct() {
    const [isLoading, setIsLoading] = useState(true);
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [selectedRoom, setSelectedRoom] = useState<ChatSearchItem | null>(null);

    const handleSelectChat = (item: ChatSearchItem) => {
        setSelectedRoom(item);
        setIsSearchOpen(false);
    };

    useEffect(() => {
        const timer = window.setTimeout(() => setIsLoading(false), 900);

        return () => window.clearTimeout(timer);
    }, []);

    return (
        <div>
            <Header heading="Messages" onSearchClick={() => setIsSearchOpen(true)} />

            <div className="space-y-3 px-3 my-4">
                <div className="flex items-center justify-between">
                    <h2 className="tracking-tight font-bold">Groups</h2>
                    <Link href="/devotional/chats/groups">
                        <LuChevronRight size={22} />
                    </Link>
                </div>
                <motion.div
                    initial="hidden"
                    animate="visible"
                    aria-busy={isLoading}
                    variants={tileListVariants}
                    key={isLoading ? "group-skeletons" : "groups"}
                    className="flex snap-x snap-mandatory scrollbar-none gap-4 overflow-x-auto"
                >
                    {isLoading
                        ? groupTiles.map((group) => (
                            <GroupTileSkeleton key={group.id} />
                        ))
                        : groupTiles.map((group) => (
                            <GroupTile
                                key={group.id}
                                {...group}
                                onSelect={() => handleSelectChat({
                                    id: group.roomId,
                                    type: "group",
                                    sender: group.sender,
                                    groupName: group.name,
                                    avatar: group.avatar,
                                    meta: `${group.participants.length} members`,
                                    message: group.lastMessage,
                                })}
                            />
                        ))}
                </motion.div>
            </div>

            <motion.ul
                initial="hidden"
                animate="visible"
                aria-busy={isLoading}
                variants={tileListVariants}
                key={isLoading ? "chat-skeletons" : "chats"}
                className="rounded-t-3xl border border-neutral-900 overflow-hidden divide-y divide-neutral-900"
            >
                {isLoading
                    ? chatTiles.map((chat) => (
                        <ChatTileSkeleton key={chat.id} />
                    ))
                    : chatTiles.map((chat) => (
                        <ChatTile
                            key={chat.id}
                            {...chat}
                            onSelect={() => handleSelectChat({
                                id: chat.roomId,
                                type: "direct",
                                sender: chat.sender,
                                avatar: chat.avatar,
                                meta: "Last seen recently",
                                message: chat.message,
                            })}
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
                    messages={chatMessages.filter((message) => message.roomId === selectedRoom.id)}
                    onSendMessage={(message) => {
                        console.log("Sending:", message);
                    }}
                />
            )}
        </div>
    );
}
