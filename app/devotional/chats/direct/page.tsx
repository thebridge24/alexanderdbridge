"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { LuChevronRight } from "react-icons/lu";
import { chatTiles, groupTiles } from "../data/data";
import { AppleTypewriterText } from "@/app/components/ui/AppleTypewriterText";
import { Header, ChatTile, GroupTile, ChatTileSkeleton, GroupTileSkeleton } from "../components";

export default function Direct() {
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const timer = window.setTimeout(() => setIsLoading(false), 900);

        return () => window.clearTimeout(timer);
    }, []);

    return (
        <motion.div className="py-6">
            <Header heading="Messages" />

            <div className="space-y-3 px-3 my-4">
                <div className="flex items-center justify-between">
                    <AppleTypewriterText text="Groups" />
                    <Link href="/groups">
                        <LuChevronRight size={22} />
                    </Link>
                </div>
                <div
                    aria-busy={isLoading}
                    className="flex snap-x snap-mandatory scrollbar-none gap-4 overflow-x-auto"
                >
                    {isLoading
                        ? groupTiles.map((group) => (
                            <GroupTileSkeleton key={group.id} />
                        ))
                        : groupTiles.map((group) => (
                            <GroupTile key={group.id} {...group} />
                        ))}
                </div>
            </div>

            <motion.ul
                aria-busy={isLoading}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                initial={{ opacity: 0, y: 50 }}
                className="rounded-t-3xl bg-neutral-950 border border-neutral-900 overflow-hidden divide-y divide-neutral-900"
            >
                {isLoading
                    ? chatTiles.map((chat) => (
                        <ChatTileSkeleton key={chat.id} />
                    ))
                    : chatTiles.map((chat) => (
                        <ChatTile key={chat.id} {...chat} />
                    ))}
            </motion.ul>
        </motion.div>
    );
}
