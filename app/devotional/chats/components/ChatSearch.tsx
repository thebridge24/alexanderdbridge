"use client";

import { motion } from "framer-motion";
import { useMemo, useState } from "react";
import { LuX, LuUsers, LuSearch, LuUserRound } from "react-icons/lu";

import Avatar from "./Avatar";
import Drawer from "./Drawer";
import StateView from "./StateView";
import { VerifiedBadge } from "@/app/components/VerifiedBadge";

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
            ariaLabel="Search chats and people"
            className="w-full max-w-md bg-black border-l border-neutral-800"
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
                            placeholder="Search chats or groups..."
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

            <main className="flex-1 overflow-y-auto px-3 divide-y divide-neutral-900/80">
                {isLoading ? (
                    <StateView status="loading" title="Finding conversations..." />
                ) : error ? (
                    <StateView
                        status="error"
                        description={error}
                        onRetry={onRetry}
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
                                : "There are no available conversations or people right now."}
                        </p>
                    </div>
                ) : (
                    <>
                        {isRefreshing && (
                            <StateView
                                status="refreshing"
                                title="Updating conversations..."
                                compact
                            />
                        )}
                        <motion.div
                            initial="hidden"
                            animate="visible"
                            variants={tileListVariants}
                            className="divide-y divide-neutral-900/80"
                        >
                            {filteredItems.map((item) => {
                                const Icon = icons[item.type];

                                return (
                                    <motion.button
                                        type="button"
                                        variants={tileItemVariants}
                                        key={`${item.type}-${item.id}`}
                                        onClick={() => handleSelect(item)}
                                        className="w-full cursor-pointer flex items-center gap-2 py-3 px-2 text-left hover:bg-neutral-900/50 transition-colors"
                                    >
                                        {/* Avatar */}
                                        {item.avatar ? (
                                            <Avatar
                                                size={44}
                                                src={item.avatar}
                                                className="shrink-0"
                                                alt={item.groupName ?? item.sender}
                                            />
                                        ) : (
                                            <div className="size-11 shrink-0 rounded-full bg-neutral-900 border border-neutral-800 grid place-items-center">
                                                {item.type === "group" ? (
                                                    <LuUsers />
                                                ) : (
                                                    <span className="text-sm font-bold text-white">
                                                        {item.sender.charAt(0).toUpperCase()}
                                                    </span>
                                                )}
                                            </div>
                                        )}

                                        {/* Details */}
                                        <div className="flex-1 min-w-0 space-y-1">
                                            <div className="flex items-center gap-1">
                                                <span className="text-xs font-bold text-white truncate">
                                                    {item.groupName ?? item.sender}
                                                </span>

                                                {item.verificationTier && (
                                                    <VerifiedBadge
                                                        size="sm"
                                                        name={item.sender}
                                                        tier={item.verificationTier}
                                                    />
                                                )}
                                            </div>

                                            <p className="text-[10px] text-neutral-500 truncate">
                                                {item.groupName && (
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
                        </motion.div>
                    </>
                )}
            </main>
        </Drawer>
    );
}
