"use client";

import { motion } from "framer-motion";
import { LuUsers, LuUserRound } from "react-icons/lu";

import Avatar from "./Avatar";
import Identity from "./Identity";
import StateView from "./StateView";
import { SearchTileSkeleton } from "./Skeleton";

import type { ChatSearchItem } from "../types/types";
import { tileItemVariants, tileListVariants } from "../types/animations";

interface SearchResultsProps {
    items: ChatSearchItem[];
    query: string;
    error?: string;
    isLoading: boolean;
    onRetry?: () => void;
    onSelect: (item: ChatSearchItem) => void;
}

const icons = {
    group: LuUsers,
    direct: LuUserRound,
};

export default function SearchResults({
    items,
    query,
    error,
    isLoading,
    onRetry,
    onSelect,
}: SearchResultsProps) {
    return isLoading ? (
        <motion.main
            role="status"
            aria-busy="true"
            initial="hidden"
            animate="visible"
            variants={tileListVariants}
            aria-label="Loading conversations"
            className="flex-1 divide-y divide-neutral-900/80 overflow-y-auto no-scrollbar"
        >
            {Array.from({ length: 5 }, (_, index) => (
                <SearchTileSkeleton key={`search-skeleton-${index}`} />
            ))}
        </motion.main>
    ) : error ? (
        <StateView
            status="error"
            onRetry={onRetry}
            description={error}
        />
    ) : items.length === 0 ? (
        <StateView
            status="empty"
            title={query ? "No results found" : "Nothing to display"}
            description={
                query
                    ? "Try another name or search term."
                    : "There are no available conversations right now."
            }
        />
    ) : (
        <motion.main
            initial="hidden"
            animate="visible"
            variants={tileListVariants}
            className="flex-1 divide-y divide-neutral-900/80 overflow-y-auto no-scrollbar"
        >
            {items.map((item) => {
                const Icon = icons[item.type];
                const name = item.groupName ?? item.sender;

                return (
                    <motion.button
                        type="button"
                        variants={tileItemVariants}
                        onClick={() => onSelect(item)}
                        key={`${item.type}-${item.id}`}
                        className="flex w-full cursor-pointer items-center gap-2 px-5 py-3 text-left transition-colors hover:bg-neutral-900/50"
                    >
                        {item.type === "group" && !item.avatar ? (
                            <div className="grid size-11 shrink-0 place-items-center rounded-full bg-neutral-900">
                                <LuUsers />
                            </div>
                        ) : (
                            <Avatar
                                size={44}
                                alt={name}
                                name={name}
                                src={item.avatar}
                            />
                        )}

                        <div className="min-w-0 flex-1 space-y-0.5">
                            <Identity
                                name={name}
                                textClass="text-xs"
                                badgeName={item.sender}
                                verificationTier={item.verificationTier}
                            />

                            <p className="truncate text-[10px] text-neutral-500">
                                {item.groupName && item.sender && (
                                    <span className="font-bold">
                                        {item.sender.split(" ")[0]}:{" "}
                                    </span>
                                )}
                                {item.message}
                            </p>
                        </div>

                        <span className="flex shrink-0 items-center gap-1 text-[9px] capitalize text-neutral-500">
                            <Icon size={12} />
                            {item.messageRequest ? "Request"
                                : item.type === "direct"
                                    ? "Direct" : item.type}
                        </span>
                    </motion.button>
                );
            })}
        </motion.main>
    );
}
