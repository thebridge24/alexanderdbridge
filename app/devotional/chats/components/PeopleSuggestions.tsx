"use client";

import { motion } from "framer-motion";
import { LuRefreshCw, LuUserRound } from "react-icons/lu";

import Avatar from "./Avatar";
import type { ChatPerson } from "../types/types";
import { VerifiedBadge } from "@/app/components/VerifiedBadge";

interface PeopleSuggestionsProps {
    people: ChatPerson[];
    isLoading: boolean;
    error?: string;
    onRetry?: () => void;
    onSelect: (person: ChatPerson) => void;
}

export default function PeopleSuggestions({
    people,
    isLoading,
    error,
    onRetry,
    onSelect,
}: PeopleSuggestionsProps) {
    const showState = isLoading || Boolean(error) || people.length === 0;

    return (
        <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 15 }}
            className="absolute inset-x-0 bottom-0 z-30 max-h-48 overflow-y-auto no-scrollbar rounded-2xl border border-neutral-800 bg-neutral-950 p-2 shadow-2xl"
            role="listbox"
            aria-label="People"
        >
            <div className="px-3 py-1.5 text-[10px] font-mono uppercase tracking-wider text-neutral-500">
                Select a person
            </div>
            {showState ? (
                <p
                    role={error ? "alert" : "status"}
                    className="px-3 py-2 text-xs text-neutral-400"
                >
                    {isLoading
                        ? "Loading people..."
                        : error || "No people found."}
                    {error && onRetry && (
                        <button
                            type="button"
                            onClick={onRetry}
                            className="ml-2 inline-flex items-center gap-1 text-neutral-200 hover:text-white"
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
                            key={person.id}
                            role="option"
                            aria-selected={false}
                            onMouseDown={(event) => event.preventDefault()}
                            onClick={() => onSelect(person)}
                            className="flex w-full cursor-pointer items-center gap-3 p-2 text-left transition-colors hover:bg-neutral-900/80"
                        >
                            {person.avatar ? (
                                <Avatar
                                    src={person.avatar}
                                    name={person.name}
                                    alt={`${person.name}'s avatar`}
                                    size={36}
                                    className="border border-neutral-800"
                                />
                            ) : (
                                <span className="grid size-9 shrink-0 place-items-center rounded-full border border-neutral-800 bg-neutral-900 text-neutral-400">
                                    <LuUserRound size={15} />
                                </span>
                            )}

                            <span className="min-w-0 flex-1">
                                <span className="flex items-center gap-1.5">
                                    <span className="truncate text-xs font-bold text-white">
                                        {person.name || "Believer"}
                                    </span>
                                    {person.verificationTier && (
                                        <VerifiedBadge
                                            tier={person.verificationTier}
                                            name={person.name}
                                            size="sm"
                                        />
                                    )}
                                </span>
                                <span className="block truncate text-[10px] text-neutral-500">
                                    {person.isMutual
                                        ? "Friend"
                                        : "Message request"}
                                </span>
                            </span>
                        </button>
                    ))}
                </div>
            )}
        </motion.div>
    );
}
