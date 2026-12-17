"use client";

import { useMemo, useState } from "react";
import { LuX, LuSearch } from "react-icons/lu";

import Drawer from "./Drawer";
import SearchResults from "./SearchResults";

import type { ChatSearchItem } from "../types/types";
import type { ChatSearchProps } from "../types/props";

export default function ChatSearch({
    items,
    error,
    isOpen,
    onRetry,
    onClose,
    onSelect,
    isLoading = false,
    placeholder = "Search chats or groups...",
}: ChatSearchProps) {
    const [query, setQuery] = useState("");

    const filteredItems = useMemo(() => {
        const value = query.trim().toLowerCase();

        if (!value) return items;

        return items.filter((item) =>
            `${item.sender} ${item.groupName ?? ""} ${item.message} ${item.meta ?? ""}`
                .toLowerCase()
                .includes(value),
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
            <header className="shrink-0 border-b border-neutral-900 bg-black px-4 pb-4 pt-5">
                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close search"
                        className="cursor-pointer rounded-full p-2.5 text-neutral-300 transition-colors hover:bg-neutral-900 hover:text-white"
                    >
                        <LuX size={20} />
                    </button>

                    <div className="relative flex-1">
                        <LuSearch className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-neutral-500" />

                        <input
                            autoFocus
                            value={query}
                            name="search"
                            type="search"
                            placeholder={placeholder}
                            onChange={(event) => setQuery(event.target.value)}
                            className="w-full rounded-full border border-neutral-800 bg-neutral-950 py-3 pl-10 pr-4 text-xs text-white placeholder-neutral-500 transition-colors focus:border-[#800020] focus:outline-none [&::-webkit-search-cancel-button]:cursor-pointer [&::-webkit-search-cancel-button]:brightness-0 [&::-webkit-search-cancel-button]:invert"
                        />
                    </div>
                </div>

                <p className="mt-4 font-mono text-[10px] text-neutral-600">
                    {query
                        ? `${filteredItems.length} results found`
                        : `${items.length} available results`}
                </p>
            </header>

            <SearchResults
                query={query}
                error={error}
                onRetry={onRetry}
                items={filteredItems}
                isLoading={isLoading}
                onSelect={handleSelect}
            />
        </Drawer>
    );
}
