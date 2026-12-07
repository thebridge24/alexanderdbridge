"use client";

import { motion } from "framer-motion";
import { useMemo, useState } from "react";
import { LuX, LuUsers, LuSearch, LuUserRound } from "react-icons/lu";

import Avatar from "./Avatar";
import Drawer from "./Drawer";
import Identity from "./Identity";
import StateView from "./StateView";
import { SearchTileSkeleton } from "./Skeleton";

import type { ChatSearchItem } from "../types/types";
import type { ChatSearchProps } from "../types/props";
import { tileItemVariants, tileListVariants } from "../types/animations";

const icons = { group: LuUsers, direct: LuUserRound };

export default function ChatSearch({
    items,
    error,
    isOpen,
    onRetry,
    onClose,
    onSelect,
    isLoading = false,
    isRefreshing = false,
    placeholder = "Search chats or groups...",
}: ChatSearchProps) {
    const [query, setQuery] = useState("");

    const filteredItems = useMemo(() => {
        const value = query.trim().toLowerCase();

        if (!value) return items;

        return items.filter((item) =>
            `${item.sender} ${item.groupName ?? ""} ${item.message} ${item.meta ?? ""}`
                .toLowerCase()
                .includes(value)
        );
    }, [items, query]);

    const handleSelect = (item: ChatSearchItem) => {
        onSelect(item);
        setQuery("");
        onClose();
    };

    return (
        <Drawer
            isOpen={isOpen}
            onClose={onClose}
            ariaLabel="Search conversations"
        >
            <header className="shrink-0 px-4 pt-5 pb-4 border-b border-neutral-900 bg-black">
                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close search"
                        className="p-2.5 rounded-full hover:bg-neutral-900 text-neutral-300 hover:text-white transition-colors cursor-pointer"
                    >
                        <LuX size={20} />
                    </button>

                    <div className="relative flex-1">
                        <LuSearch className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-neutral-500 pointer-events-none" />

                        <input
                            autoFocus
                            name="search"
                            type="search"
                            value={query}
                            placeholder={placeholder}
                            onChange={(event) => setQuery(event.target.value)}
                            className="w-full bg-neutral-950 border border-neutral-800 rounded-full py-3 pl-10 pr-4 text-xs text-white [&::-webkit-search-cancel-button]:cursor-pointer [&::-webkit-search-cancel-button]:brightness-0 [&::-webkit-search-cancel-button]:invert placeholder-neutral-500 focus:outline-none focus:border-[#800020] transition-colors"
                        />
                    </div>
                </div>

                <p className="text-[10px] text-neutral-600 font-mono mt-4">
                    {query
                        ? `${filteredItems.length} results found`
                        : `${items.length} available results`}
                </p>
            </header>

            {isLoading ? (
                <motion.main
                    role="status"
                    aria-busy="true"
                    initial="hidden"
                    animate="visible"
                    variants={tileListVariants}
                    aria-label="Loading conversations"
                    className="flex-1 overflow-y-auto no-scrollbar divide-y divide-neutral-900/80"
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
            ) : filteredItems.length === 0 ? (
                <div className="py-20 text-center space-y-3">
                    <div className="size-12 rounded-full bg-neutral-900 flex items-center justify-center mx-auto">
                        <LuSearch className="text-neutral-600" />
                    </div>

                    <p className="text-xs font-bold text-neutral-300">
                        {query ? "No results found" : "Nothing to display"}
                    </p>

                    <p className="text-[10px] text-neutral-600">
                        {query
                            ? "Try another name or search term."
                            : "There are no available conversations right now."}
                    </p>
                </div>
            ) : (
                <>
                    {isRefreshing && (
                        <StateView
                            compact
                            status="refreshing"
                            title="Updating conversations..."
                        />
                    )}
                    <motion.main
                        initial="hidden"
                        animate="visible"
                        variants={tileListVariants}
                        className="flex-1 overflow-y-auto no-scrollbar divide-y divide-neutral-900/80"
                    >
                        {filteredItems.map((item) => {
                            const Icon = icons[item.type];

                            return (
                                <motion.button
                                    type="button"
                                    variants={tileItemVariants}
                                    key={`${item.type}-${item.id}`}
                                    onClick={() => handleSelect(item)}
                                    className="w-full cursor-pointer flex items-center gap-2 py-3 px-5 text-left hover:bg-neutral-900/50 transition-colors"
                                >
                                    {item.type === "group" && !item.avatar ? (
                                        <div className="size-11 shrink-0 rounded-full bg-neutral-900 grid place-items-center">
                                            <LuUsers />
                                        </div>
                                    ) : (
                                        <Avatar
                                            size={44}
                                            src={item.avatar}
                                            alt={item.groupName ?? item.sender}
                                            name={item.groupName ?? item.sender}
                                        />
                                    )}

                                    <div className="flex-1 min-w-0 space-y-1">
                                        <Identity
                                            textClass="text-xs"
                                            badgeName={item.sender}
                                            name={item.groupName ?? item.sender}
                                            verificationTier={item.verificationTier}
                                        />

                                        <p className="text-[10px] text-neutral-500 truncate">
                                            {item.groupName && item.sender && (
                                                <span className="font-bold">{item.sender.split(" ")[0]}: </span>
                                            )}
                                            {item.message}
                                        </p>

                                        <p className="text-[10px] text-neutral-600 truncate">
                                            {item.meta}
                                        </p>
                                    </div>

                                    <span className="shrink-0 flex items-center gap-1 text-[9px] text-neutral-500 capitalize">
                                        <Icon size={12} />
                                        {item.type === "direct" ? "Direct" : item.type}
                                    </span>
                                </motion.button>
                            );
                        })}
                    </motion.main>
                </>
            )}
        </Drawer>
    );
}
