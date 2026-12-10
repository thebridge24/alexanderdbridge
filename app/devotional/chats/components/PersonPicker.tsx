"use client";

import { motion } from "framer-motion";
import { LuRefreshCw } from "react-icons/lu";

import Avatar from "./Avatar";
import Identity from "./Identity";
import { SearchTileSkeleton } from "./Skeleton";
import { tileListVariants } from "../types/animations";
import type { PersonPickerProps } from "../types/props";

export default function PersonPicker({
    error,
    people,
    onRetry,
    onSelect,
    isLoading,
}: PersonPickerProps) {
    return (
        <motion.div
            role="listbox"
            aria-label="People"
            exit={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            initial={{ opacity: 0, y: 15 }}
            className="absolute inset-x-0 top-full z-30 mt-2 max-h-48 overflow-y-auto no-scrollbar rounded-2xl border border-neutral-800 bg-neutral-950 py-2 shadow-2xl"
        >
            <div className="px-5 py-2 text-[10px] font-mono uppercase tracking-wider text-neutral-500">
                Select a person
            </div>
            {isLoading ? (
                <motion.div
                    role="status"
                    aria-busy="true"
                    initial="hidden"
                    animate="visible"
                    variants={tileListVariants}
                    aria-label="Loading people"
                    className="divide-y divide-neutral-900"
                >
                    {Array.from({ length: 3 }, (_, index) => (
                        <SearchTileSkeleton key={`search-skeleton-${index}`} />
                    ))}
                </motion.div>
            ) : error || people.length === 0 ? (
                <p
                    role={error ? "alert" : "status"}
                    className="px-5 py-2 text-xs text-neutral-400"
                >
                    {error || "No people found."}

                    {error && onRetry && (
                        <button
                            type="button"
                            onClick={onRetry}
                            className="ml-2 inline-flex items-center p-2 gap-1 text-neutral-200 hover:text-white"
                        >
                            <LuRefreshCw size={12} />
                            Try again
                        </button>
                    )}
                </p>
            ) : (
                <div className="divide-y divide-neutral-900">
                    {people.map((person) => (
                        <button
                            type="button"
                            role="option"
                            key={person.id}
                            aria-selected={false}
                            onClick={() => onSelect(person)}
                            onMouseDown={(event) => event.preventDefault()}
                            className="flex w-full cursor-pointer items-center gap-3 px-3 py-2 text-left transition-colors hover:bg-neutral-900/80"
                        >
                            <Avatar
                                size={36}
                                name={person.name}
                                src={person.avatar}
                                alt={`${person.name}'s avatar`}
                            />

                            <div className="min-w-0 flex-1">
                                <Identity
                                    textClass="text-xs"
                                    name={person.name || "Believer"}
                                    verificationTier={person.verificationTier}
                                />
                                <span className="block truncate text-[10px] text-neutral-500">
                                    {person.isMutual ? "Friend" : "Request"}
                                </span>
                            </div>
                        </button>
                    ))}
                </div>
            )}
        </motion.div>
    );
}
