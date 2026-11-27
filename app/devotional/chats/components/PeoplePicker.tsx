"use client";

import { motion } from "framer-motion";
import { useMemo, useState } from "react";
import { LuX, LuSearch } from "react-icons/lu";

import Drawer from "./Drawer";
import StateView from "./StateView";
import PersonOption from "./PersonOption";

import type { Person } from "../types/types";
import { tileListVariants } from "../types/animations";
import type { PeoplePickerProps } from "../types/props";

export default function PeoplePicker<T extends Person>({
    title,
    isOpen,
    people,
    error,
    onRetry,
    onClose,
    onSearch,
    description,
    isLoading = false,
    searchPlaceholder = "Search people",
    ...selection
}: PeoplePickerProps<T>) {
    const [search, setSearch] = useState("");

    const isMultiple = selection.mode === "multiple";

    const filteredPeople = useMemo(() => {
        if (!people) return [];

        const value = search.trim().toLowerCase();

        if (!value) return people;

        return people.filter((person) =>
            person.name.toLowerCase().includes(value)
        );
    }, [people, search]);

    const handleSearch = (value: string) => {
        setSearch(value);
        onSearch?.(value);
    };

    const handleClose = () => {
        setSearch("");
        onClose();
    };

    const handleSelect = (person: T) => {
        if (selection.mode !== "single") return;

        selection.onSelect(person);
        handleClose();
    };

    const handleToggle = (id: string) => {
        if (selection.mode !== "multiple") return;

        selection.onToggle(id);
    };

    const isSelected = (id: string) => {
        if (selection.mode === "single") {
            return selection.selectedId === id;
        }

        return selection.selectedIds.includes(id);
    };

    return (
        <Drawer
            isOpen={isOpen}
            position="left"
            ariaLabel={title}
            onClose={handleClose}
            className="w-full max-w-md border-r border-neutral-800 bg-black"
        >
            <header className="shrink-0 border-b border-neutral-900 bg-black px-4 pt-5 pb-4">
                <div className="flex items-center justify-between py-4">
                    <div>
                        <h2 className="text-lg font-semibold text-white">
                            {title}
                        </h2>

                        <p className="text-xs text-neutral-500">
                            {description}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={handleClose}
                        aria-label="Close people picker"
                        className="cursor-pointer rounded-full p-2.5 text-neutral-300 transition-colors hover:bg-neutral-900 hover:text-white"
                    >
                        <LuX size={20} />
                    </button>
                </div>

                <div className="relative">
                    <LuSearch className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-neutral-500" />

                    <input
                        autoFocus
                        name="search"
                        type="search"
                        value={search}
                        placeholder={searchPlaceholder}
                        onChange={(event) => handleSearch(event.target.value)}
                        className="w-full rounded-full border border-neutral-800 bg-neutral-950 py-3 pr-4 pl-10 text-xs text-white transition-colors placeholder:text-neutral-500 focus:border-[#800020] focus:outline-none [&::-webkit-search-cancel-button]:cursor-pointer [&::-webkit-search-cancel-button]:brightness-0 [&::-webkit-search-cancel-button]:invert"
                    />
                </div>
            </header>

            <main className="min-h-0 flex-1 divide-y divide-neutral-900/80 overflow-y-auto px-3">
                {error ? (
                    <StateView
                        status="error"
                        onRetry={onRetry}
                        description={error}
                        title="Couldn't load people"
                    />
                ) : isLoading ? (
                    <StateView
                        status="loading"
                        title="Loading people..."
                    />
                ) : people === undefined ? (
                    <StateView
                        status="error"
                        onRetry={onRetry}
                        title="People are unavailable"
                        description="The people list has not been loaded."
                    />
                ) : filteredPeople.length > 0 ? (
                    <motion.div
                        initial="hidden"
                        animate="visible"
                        variants={tileListVariants}
                        className="divide-y divide-neutral-900/80"
                    >
                        {filteredPeople.map((person) => (
                            <PersonOption
                                key={person.id}
                                person={person}
                                selected={isSelected(person.id)}
                                onClick={() =>
                                    isMultiple ? handleToggle(person.id) : handleSelect(person)
                                }
                            />
                        ))}
                    </motion.div>
                ) : (
                    <StateView
                        status="empty"
                        title="No people found"
                        description="Try searching with another name."
                    />
                )}
            </main>

            {isMultiple && (
                <footer className="shrink-0 px-5 py-4">
                    <button
                        type="button"
                        onClick={handleClose}
                        disabled={selection.selectedIds.length === 0}
                        className="w-full cursor-pointer rounded-full bg-[#800020] px-5 py-4 text-base font-medium text-white shadow-sm transition-all hover:bg-red-900 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        Done ({selection.selectedIds.length} selected)
                    </button>
                </footer>
            )}
        </Drawer>
    );
}
