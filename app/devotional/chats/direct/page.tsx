"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { LuChevronRight } from "react-icons/lu";

import { getChatTheme } from "../utils";
import { tileListVariants } from "../types/animations";
import { chatTiles, groupTiles, chatMessages, chatSearchItems } from "../data/data";
import type { ChatDataStatus, ChatRoomAction, ChatSearchItem } from "../types/types";
import {
    Header,
    ChatFab,
    ChatRoom,
    ChatTile,
    GroupTile,
    StateView,
    ChatSearch,
    BottomSheet,
    ChatTileSkeleton,
    GroupTileSkeleton
} from "../components";


export default function Direct() {
    const [dataError, setDataError] = useState<string>();
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [isNewChatOpen, setIsNewChatOpen] = useState(false);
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
        const timer = window.setTimeout(() => {
            setDataStatus(chatTiles.length || groupTiles.length ? "ready" : "empty");
        }, 900);

        return () => window.clearTimeout(timer);
    }, []);

    const refreshChats = () => {
        setDataError(undefined);
        setDataStatus("refreshing");
        window.setTimeout(() => {
            setDataStatus(chatTiles.length || groupTiles.length ? "ready" : "empty");
        }, 450);
    };

    const retryChats = () => {
        setDataError(undefined);
        setDataStatus("loading");
        window.setTimeout(() => {
            setDataStatus(chatTiles.length || groupTiles.length ? "ready" : "empty");
        }, 650);
    };

    const isLoading = dataStatus === "loading";

    return (
        <div>
            <Header
                heading="Bridge Chat"
                onRefreshClick={refreshChats}
                isRefreshing={dataStatus === "refreshing"}
                onSearchClick={() => setIsSearchOpen(true)}
            />

            {dataStatus === "refreshing" && (
                <StateView status="refreshing" title="Refreshing chats..." compact />
            )}

            {dataStatus === "error" ? (
                <StateView
                    status="error"
                    onRetry={retryChats}
                    description={dataError}
                />
            ) : (
                <>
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
                                ? visibleGroupTiles.length > 0
                                    ? visibleGroupTiles.map((group) => (
                                        <GroupTileSkeleton key={group.id} />
                                    ))
                                    : <StateView status="loading" title="Loading groups..." compact />
                                : visibleGroupTiles.length === 0
                                    ? <StateView status="empty" title="No groups yet" description="Groups you join will appear here." compact />
                                    : visibleGroupTiles.map((group) => (
                                        <GroupTile
                                            key={group.id}
                                            {...group}
                                            onSelect={() => handleSelectRoomById(group.roomId)}
                                        />
                                    ))}
                        </motion.div>
                    </div>

                    {isLoading && visibleChatTiles.length === 0 ? (
                        <StateView status="loading" title="Loading conversations..." />
                    ) : isLoading ? (
                        <motion.ul
                            aria-busy
                            initial="hidden"
                            animate="visible"
                            key="chat-skeletons"
                            variants={tileListVariants}
                            className="rounded-t-3xl border border-neutral-900 overflow-hidden divide-y divide-neutral-900"
                        >
                            {visibleChatTiles.map((chat) => (
                                <ChatTileSkeleton key={chat.id} />
                            ))}
                        </motion.ul>
                    ) : visibleChatTiles.length === 0 ? (
                        <StateView
                            status="empty"
                            title="No chats yet"
                            description="Your direct conversations will appear here."
                        />
                    ) : (
                        <motion.ul
                            key="chats"
                            initial="hidden"
                            animate="visible"
                            variants={tileListVariants}
                            aria-busy={dataStatus === "refreshing"}
                            className="rounded-t-3xl border border-neutral-900 overflow-hidden divide-y divide-neutral-900"
                        >
                            {visibleChatTiles.map((chat) => (
                                <ChatTile
                                    key={chat.id}
                                    {...chat}
                                    onSelect={() => handleSelectRoomById(chat.roomId)}
                                />
                            ))}
                        </motion.ul>
                    )}
                </>
            )}

            <ChatFab type="direct" onAction={() => setIsNewChatOpen(true)} />

            <BottomSheet
                className="max-w-2xl"
                isOpen={isNewChatOpen}
                ariaLabel="Start a new chat"
                onClose={() => setIsNewChatOpen(false)}
            >
                Hello
            </BottomSheet>

            <ChatSearch
                onRetry={retryChats}
                isOpen={isSearchOpen}
                isLoading={isLoading}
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
