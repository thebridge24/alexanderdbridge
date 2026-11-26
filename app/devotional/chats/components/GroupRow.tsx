"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { LuChevronRight } from "react-icons/lu";

import GroupTile from "./GroupTile";
import StateView from "./StateView";
import { GroupTileSkeleton } from "./Skeleton";

import { groupTiles } from "../data/data";
import type { GroupRowProps } from "../types/props";
import { tileListVariants } from "../types/animations";

type GroupItem = (typeof groupTiles)[number];

export default function GroupRow({
    groups,
    onSelect,
    isLoading,
}: GroupRowProps<GroupItem>) {
    return (
        <section className="my-4 space-y-3 px-3">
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
                {isLoading ? (
                    groups.length > 0 ? (
                        groups.map((group) => (
                            <GroupTileSkeleton key={group.id} />
                        ))
                    ) : (
                        <StateView
                            compact
                            status="loading"
                            title="Loading groups..."
                        />
                    )
                ) : groups.length === 0 ? (
                    <StateView
                        compact
                        status="empty"
                        title="No groups yet"
                        description="Groups you join will appear here."
                    />
                ) : (
                    groups.map((group) => (
                        <GroupTile
                            key={group.id}
                            {...group}
                            onSelect={() => onSelect(group.roomId)}
                        />
                    ))
                )}
            </motion.div>
        </section>
    );
}
