"use client";

import { useMemo } from "react";
import { AnimatePresence } from "framer-motion";
import { LuSearch, LuSparkles, LuMessageCircle } from "react-icons/lu";

import PeopleSuggestions from "./PeopleSuggestions";
import type { ChatSetupProps } from "../types/props";
import { VerifiedBadge } from "@/app/components/VerifiedBadge";

export default function ChatSetup({
    person,
    message,
    people,
    searchQuery,
    isLoading,
    error,
    submitError,
    onRetry,
    onSearchChange,
    onSelectPerson,
    onMessageChange,
}: ChatSetupProps) {
    const isRequest = person?.isMutual === false;
    const normalizedQuery = searchQuery.trim().replace(/^@/, "").toLowerCase();
    const filteredPeople = useMemo(
        () =>
            (people ?? []).filter((candidate) =>
                candidate.name.toLowerCase().includes(normalizedQuery),
            ),
        [normalizedQuery, people],
    );
    const showSuggestions = searchQuery.trim().length > 0;

    return (
        <>
            <div className="overflow-hidden rounded-3xl border border-neutral-800/70 bg-neutral-900">
                <label className="flex items-center gap-3.5 px-4 py-3.5">
                    <span className="grid size-10 shrink-0 place-items-center text-neutral-400">
                        <LuSearch size={18} />
                    </span>

                    <div className="relative flex min-w-0 flex-1 items-center">
                        <input
                            type="search"
                            placeholder="Search people..."
                            value={searchQuery || person?.name || ""}
                            aria-label="Search people to start a chat"
                            onFocus={(event) => {
                                if (person && !searchQuery) {
                                    event.currentTarget.select();
                                }
                            }}
                            onChange={(event) => onSearchChange(event.target.value)}
                            className="w-full min-w-0 bg-transparent text-base text-neutral-100 placeholder:text-neutral-500 focus:outline-none [&::-webkit-search-cancel-button]:cursor-pointer [&::-webkit-search-cancel-button]:brightness-0 [&::-webkit-search-cancel-button]:invert"
                        />
                        {person && !searchQuery && person.verificationTier && (
                            <div aria-hidden="true" className="pointer-event-none absolute inset-y-0 left-0 right-7 flex items-center gap-1 overflow-hidden">
                                <span className="invisible truncate whitespace-pre text-base">
                                    {person.name}
                                </span>
                                <VerifiedBadge
                                    size="sm"
                                    name={person.name}
                                    tier={person.verificationTier}
                                />
                            </div>
                        )}
                    </div>
                </label>

                <div className="mx-4 h-px bg-neutral-800" />

                <label className="flex items-center gap-3.5 px-4 py-3.5">
                    <span className="grid size-10 shrink-0 place-items-center text-neutral-400">
                        {isRequest ? (
                            <LuSparkles size={18} />
                        ) : (
                            <LuMessageCircle size={18} />
                        )}
                    </span>

                    <input
                        type="text"
                        maxLength={160}
                        value={message}
                        onChange={(event) => onMessageChange(event.target.value)}
                        className="min-w-0 flex-1 bg-transparent text-base text-neutral-100 placeholder:text-neutral-500 focus:outline-none"
                        placeholder={
                            person
                                ? isRequest
                                    ? `Write a message to ${person.name}...`
                                    : `Say hi to ${person.name} (optional)...`
                                : "Write an optional message..."
                        }
                    />
                </label>
            </div>

            <div className="relative min-h-48">
                <AnimatePresence>
                    {showSuggestions && (
                        <PeopleSuggestions
                            key="people-suggestions"
                            people={filteredPeople}
                            isLoading={isLoading}
                            error={error}
                            onRetry={onRetry}
                            onSelect={onSelectPerson}
                        />
                    )}
                </AnimatePresence>
            </div>

            {isRequest && person && (
                <p className="px-2 text-xs leading-relaxed text-neutral-400">
                    You and{" "}
                    <span className="font-medium text-neutral-200">
                        {person.name}
                    </span>{" "}
                    are not mutual followers yet. This will arrive as a{" "}
                    <span className="font-medium text-rose-400">
                        message request
                    </span>
                    .
                </p>
            )}

            {submitError && (
                <p role="alert" className="px-2 text-xs leading-relaxed text-rose-400">
                    {submitError}
                </p>
            )}
        </>
    );
}
