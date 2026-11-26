"use client";

import { useState } from "react";
import { LuCheck, LuSearch, LuX } from "react-icons/lu";

import Avatar from "./Avatar";
import Drawer from "./Drawer";
import type { MemberPickerProps } from "../types/props";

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
            className="w-full max-w-md bg-white text-neutral-900"
        >
            <div className="flex items-center justify-between border-b border-neutral-100 px-5 py-4">
                <div>
                    <h2 className="text-lg font-semibold">
                        Add members
                    </h2>

                    <p className="text-xs text-neutral-400">
                        Select friends to add to your group.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close member picker"
                    className="cursor-pointer rounded-full bg-neutral-100 p-2 text-neutral-700 hover:bg-neutral-200"
                >
                    <LuX size={18} />
                </button>
            </div>

            <div className="px-5 py-4">
                <div className="flex items-center gap-3 rounded-xl bg-neutral-100 px-4 py-3">
                    <LuSearch className="text-neutral-400" size={18} />

                    <input
                        value={search}
                        placeholder="Search friends"
                        onChange={(event) => setSearch(event.target.value)}
                        className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-neutral-400"
                    />
                </div>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-5">
                {filteredMembers.length > 0 ? (
                    <div className="space-y-2">
                        {filteredMembers.map((member) => {
                            const isSelected = selectedIds.includes(member.id);

                            return (
                                <button
                                    key={member.id}
                                    type="button"
                                    onClick={() => onToggle(member.id)}
                                    className="flex w-full cursor-pointer items-center gap-3 rounded-xl p-3 text-left transition-colors hover:bg-neutral-50"
                                >
                                    <Avatar
                                        size={44}
                                        alt={member.sender}
                                        className="object-cover"
                                        src={
                                            member.avatar ||
                                            `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(member.sender)}`
                                        }
                                    />

                                    <span className="flex-1 truncate text-sm font-medium text-neutral-800">
                                        {member.sender}
                                    </span>

                                    <span
                                        className={`flex h-6 w-6 items-center justify-center rounded-full border transition-colors ${isSelected
                                            ? "border-[#800020] bg-[#800020] text-white"
                                            : "border-neutral-300 text-transparent"
                                            }`}
                                    >
                                        <LuCheck size={14} />
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                ) : (
                    <p className="py-10 text-center text-sm text-neutral-400">
                        No friends found.
                    </p>
                )}
            </div>

            <div className="shrink-0 border-t border-neutral-100 px-5 py-4">
                <button
                    type="button"
                    onClick={onClose}
                    className="w-full cursor-pointer rounded-full bg-[#800020] px-5 py-3.5 text-sm font-medium text-white transition-colors hover:bg-red-900"
                >
                    Done ({selectedIds.length} selected)
                </button>
            </div>
        </Drawer>
    );
}
