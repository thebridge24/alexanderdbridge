"use client";

import { motion } from "framer-motion";
import { groupTiles } from "../data/data";
import { useState, useEffect } from "react";
import { ChatSearchItem } from "../types/types";
import { tileListVariants } from "../types/animations";
import { Header, ChatTile, ChatSearch, ChatTileSkeleton } from "../components";

export default function Groups() {
    const [isLoading, setIsLoading] = useState(true);
    const [isSearchOpen, setIsSearchOpen] = useState(false);

    // todo: Example data. To be replaced with your actual API results.
    const searchItems: ChatSearchItem[] = [
        {
            id: "1",
            type: "direct",
            title: "John Doe",
            subtitle: "@johndoe",
            meta: "Start a conversation",
        },
        {
            id: "2",
            type: "group",
            title: "Developers Community",
            subtitle: "Frontend and backend developers",
            meta: "24 members",
        },
        {
            id: "3",
            type: "group",
            title: "Project Discussion",
            subtitle: "You: I'll send the update shortly",
            meta: "Last conversation",
        },
    ];

    const handleSelectChat = (item: ChatSearchItem) => {
        // todo: open the selected conversation.
        console.log("Selected:", item);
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
                items={searchItems}
                isOpen={isSearchOpen}
                isLoading={isLoading}
                onSelect={handleSelectChat}
                onClose={() => setIsSearchOpen(false)}
            />
        </div>
    );
}
