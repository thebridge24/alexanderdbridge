"use client";

import { motion } from "framer-motion";
import type { ComponentProps } from "react";

import ChatTile from "./ChatTile";
import StateView from "./StateView";
import { ChatTileSkeleton } from "./Skeleton";

import type { ChatListProps } from "../types/props";
import { tileListVariants } from "../types/animations";

type ChatItem = Omit<ComponentProps<typeof ChatTile>, "onSelect">;

export default function ChatList({
    items,
    onSelect,
    isLoading,
    className = "",
    isRefreshing = false,
    emptyTitle = "No chats yet",
    loadingTitle = "Loading conversations...",
    emptyDescription = "Your conversations will appear here.",
}: ChatListProps<ChatItem>) {
    if (isLoading && items.length === 0) {
        return <StateView status="loading" title={loadingTitle} />;
    }

    if (isLoading) {
        return (
            <motion.ul
                aria-busy
                initial="hidden"
                animate="visible"
                key="chat-skeletons"
                variants={tileListVariants}
                className={`overflow-hidden divide-y divide-neutral-900 ${className}`}
            >
                {items.map((item) => (
                    <ChatTileSkeleton key={item.id} />
                ))}
            </motion.ul>
        );
    }

    if (items.length === 0) {
        return (
            <StateView
                status="empty"
                title={emptyTitle}
                description={emptyDescription}
            />
        );
    }

    return (
        <motion.ul
            key="chats"
            initial="hidden"
            animate="visible"
            aria-busy={isRefreshing}
            variants={tileListVariants}
            className={`overflow-hidden divide-y divide-neutral-900 ${className}`}
        >
            {items.map((item) => (
                <ChatTile
                    key={item.id}
                    {...item}
                    onSelect={() => onSelect(item.roomId)}
                />
            ))}
        </motion.ul>
    );
}
