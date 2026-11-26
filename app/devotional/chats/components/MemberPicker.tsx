"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { LuCheck, LuSearch, LuX } from "react-icons/lu";

import Avatar from "./Avatar";
import Drawer from "./Drawer";
import StateView from "./StateView";
import { VerifiedBadge } from "@/app/components/VerifiedBadge";

import type { MemberPickerProps } from "../types/props";
import { tileItemVariants, tileListVariants } from "../types/animations";

export default function MemberPicker({
    isOpen,
    members,
    onClose,
    onToggle,
    selectedIds,
}: MemberPickerProps) {
    const [search, setSearch] = useState("");

    const filteredMembers = members.filter((member) =>
        member.sender.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <Drawer
            isOpen={isOpen}
            position="left"
            onClose={onClose}
            ariaLabel="Select group members"
            className="w-full max-w-md bg-black border-r border-neutral-800"
        >
            <header className="shrink-0 px-4 pt-5 pb-4 border-b border-neutral-900 bg-black">
                <div className="flex items-center justify-between py-4">
                    <div>
                        <h2 className="text-lg text-white font-semibold">
                            Add members
                        </h2>

                        <p className="text-xs text-neutral-500">
                            Select friends to add to your group.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close member picker"
                        className="p-2.5 rounded-full hover:bg-neutral-900 text-neutral-300 hover:text-white transition-colors cursor-pointer"
                    >
                        <LuX size={20} />
                    </button>
                </div>

                <div className="relative flex-1">
                    <LuSearch className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-neutral-500 pointer-events-none" />

                    <input
                        autoFocus
                        name="search"
                        type="search"
                        value={search}
                        placeholder="Search friends"
                        onChange={(event) => setSearch(event.target.value)}
                        className="w-full bg-neutral-950 border border-neutral-800 rounded-full py-3 pl-10 pr-4 text-xs text-white [&::-webkit-search-cancel-button]:cursor-pointer [&::-webkit-search-cancel-button]:brightness-0 [&::-webkit-search-cancel-button]:invert placeholder-neutral-500 focus:outline-none focus:border-[#800020] transition-colors"
                    />
                </div>
            </header>

            <main className="flex-1 overflow-y-auto px-3 divide-y divide-neutral-900/80">
                {filteredMembers.length > 0 ? (
                    <motion.div
                        initial="hidden"
                        animate="visible"
                        variants={tileListVariants}
                        className="divide-y divide-neutral-900/80"
                    >
                        {filteredMembers.map((member) => {
                            const isSelected = selectedIds.includes(member.id);

                            return (
                                <motion.button
                                    type="button"
                                    key={member.id}
                                    variants={tileItemVariants}
                                    onClick={() => onToggle(member.id)}
                                    className="w-full cursor-pointer flex items-center gap-2 py-3 px-2 text-left hover:bg-neutral-900/50 transition-colors"
                                >
                                    <Avatar
                                        size={44}
                                        alt={member.sender}
                                        src={
                                            member.avatar ||
                                            `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(member.sender)}`
                                        }
                                    />

                                    <div className="flex-1 min-w-0 flex items-center gap-1">
                                        <span className="truncate text-sm font-medium text-white">
                                            {member.sender}
                                        </span>

                                        {member.verificationTier && (
                                            <VerifiedBadge
                                                size="sm"
                                                name={member.sender}
                                                tier={member.verificationTier}
                                            />
                                        )}
                                    </div>

                                    <span
                                        className={`flex size-5 items-center justify-center rounded-full border transition-colors ${isSelected
                                                ? "border-[#800020] bg-[#800020] text-white"
                                                : "border-neutral-300 text-transparent"
                                            }`}
                                    >
                                        <LuCheck size={14} />
                                    </span>
                                </motion.button>
                            );
                        })}
                    </motion.div>
                ) : (
                    <StateView
                        status="empty"
                        title="No friends found"
                        description="Try searching with another name."
                    />
                )}
            </main>

            <footer className="shrink-0 px-5 py-4">
                <button
                    type="button"
                    onClick={onClose}
                    className="w-full cursor-pointer rounded-full bg-[#800020] px-5 py-3.5 text-sm font-medium text-white transition-colors hover:bg-red-900"
                >
                    Done ({selectedIds.length} selected)
                </button>
            </footer>
        </Drawer>
    );
}
