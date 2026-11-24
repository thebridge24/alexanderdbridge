"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { LuChevronRight } from "react-icons/lu";

import { getChatTheme } from "../utils";
import { tileListVariants } from "../types/animations";
import type { ChatRoomAction, ChatSearchItem } from "../types/types";
import { chatTiles, groupTiles, chatMessages, chatSearchItems } from "../data/data";
import { Header, ChatRoom, ChatTile, GroupTile, ChatSearch, ChatTileSkeleton, GroupTileSkeleton } from "../components";


export default function Direct() {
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
            console.error(`Missing mock chat room data for "${roomId}".`);
            return;
        }
        handleSelectChat(room);
    };

    const handleRoomAction = (action: ChatRoomAction, room: ChatSearchItem) => {
        if (action === "report") return;

        setHiddenRoomIds((current) => new Set(current).add(room.id));
        setSelectedRoom(null);
    };

    const visibleChatTiles = chatTiles.filter((chat) => !hiddenRoomIds.has(chat.roomId));
    const visibleGroupTiles = groupTiles.filter((group) => !hiddenRoomIds.has(group.roomId));
    const visibleSearchItems = chatSearchItems.filter((item) => !hiddenRoomIds.has(item.id));

    useEffect(() => {
        void getChatTheme();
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
                        ? visibleGroupTiles.map((group) => (
                            <GroupTileSkeleton key={group.id} />
                        ))
                        : visibleGroupTiles.map((group) => (
                            <GroupTile
                                key={group.id}
                                {...group}
                                onSelect={() => handleSelectRoomById(group.roomId)}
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
                    ? visibleChatTiles.map((chat) => (
                        <ChatTileSkeleton key={chat.id} />
                    ))
                    : visibleChatTiles.map((chat) => (
                        <ChatTile
                            key={chat.id}
                            {...chat}
                            onSelect={() => handleSelectRoomById(chat.roomId)}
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
