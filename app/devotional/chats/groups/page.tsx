"use client";

import { motion } from "framer-motion";
import { groupTiles } from "../data/data";
import { useEffect, useState } from "react";
import { Header, ChatTile, ChatTileSkeleton } from "../components";

export default function Groups() {
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const timer = window.setTimeout(() => setIsLoading(false), 900);

        return () => window.clearTimeout(timer);
    }, []);

    return (
        <motion.div>
            <Header back heading="Groups" />

            <ul
                aria-busy={isLoading}
                className="mt-4 rounded-t-3xl bg-neutral-950 border border-neutral-900 overflow-hidden divide-y divide-neutral-900"
            >
                {isLoading
                    ? groupTiles.map((group) => (
                        <ChatTileSkeleton key={group.id} />
                    ))
                    : groupTiles.map((group) => (
                        <ChatTile
                            key={group.id}
                            id={group.id}
                            sender={group.sender}
                            unread={group.unread}
                            avatar={group.avatar}
                            groupName={group.name}
                            message={group.lastMessage}
                            isRead={group.unread === 0}
                            timestamp={new Date("2026-11-21T11:50:00")}
                        />
                    ))}
            </ul>
        </motion.div>
    );
}
