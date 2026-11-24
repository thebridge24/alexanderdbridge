"use client";

import { motion } from "framer-motion";
import { groupTiles } from "../data/data";
import { useState, useEffect } from "react";
import { tileListVariants } from "../types/animations";
import { Header, ChatTile, ChatTileSkeleton } from "../components";

export default function Groups() {
    const [isLoading, setIsLoading] = useState(true);
    const [isSearchOpen, setIsSearchOpen] = useState(false);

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
        </div>
    );
}
