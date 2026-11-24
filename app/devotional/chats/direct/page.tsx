"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { LuChevronRight } from "react-icons/lu";
import { ChatSearchItem } from "../types/types";
import { chatTiles, groupTiles } from "../data/data";
import { tileListVariants } from "../types/animations";
import { Header, ChatTile, GroupTile, ChatSearch, ChatTileSkeleton, GroupTileSkeleton } from "../components";

export default function Direct() {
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
                            <GroupTile key={group.id} {...group} />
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
                        <ChatTile key={chat.id} {...chat} />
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
