"use client";

import Avatar from "./Avatar";
import { LuPlus } from "react-icons/lu";
import type { GroupMembersProps } from "../types/props";

export default function GroupMembers({
    onAdd,
    members,
    onToggle,
    selectedIds,
}: GroupMembersProps) {
    const selectedMembers = members.filter((member) =>
        selectedIds.includes(member.id)
    );

    const visibleMembers = selectedMembers.slice(0, 2);
    const remaining = selectedMembers.length - visibleMembers.length;

    return (
        <section className="flex items-start gap-5 overflow-x-auto pb-1 no-scrollbar">
            <button
                type="button"
                onClick={onAdd}
                className="flex cursor-pointer shrink-0 flex-col items-center text-center"
            >
                <span className="flex h-14 w-14 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-800 transition-colors hover:bg-neutral-50">
                    <LuPlus size={20} />
                </span>

                <span className="mt-2 text-xs font-semibold text-neutral-900">
                    Add
                </span>

                <span className="text-[11px] text-neutral-400">
                    Member
                </span>
            </button>

            {/* Current User */}
            <div className="flex shrink-0 flex-col items-center text-center">
                <Avatar
                    alt="You"
                    size={56}
                    src="https://api.dicebear.com/9.x/avataaars/svg?seed=You"
                />

                <span className="mt-2 text-xs font-semibold text-neutral-900">
                    You
                </span>

                <span className="text-[11px] text-neutral-400">
                    Admin
                </span>
            </div>

            {/* Selected Members */}
            {visibleMembers.map((member) => (
                <button
                    type="button"
                    key={member.id}
                    onClick={() => onToggle(member.id)}
                    className="flex  cursor-pointer shrink-0 flex-col items-center text-center"
                >
                    <Avatar
                        size={56}
                        alt={member.sender}
                        className="ring-2 ring-[#800020] ring-offset-2"
                        src={
                            member.avatar ||
                            `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(member.sender)}`
                        }
                    />

                    <span className="mt-2 max-w-16 truncate text-xs font-semibold text-neutral-900">
                        {member.sender}
                    </span>

                    <span className="text-[11px] text-neutral-400">
                        Member
                    </span>
                </button>
            ))}

            {/* Remaining Members */}
            {remaining > 0 && (
                <div className="flex shrink-0 flex-col items-center text-center">
                    <div className="grid size-14 place-items-center rounded-full bg-neutral-100 text-sm font-semibold text-neutral-700">
                        +{remaining}
                    </div>

                    <span className="mt-2 text-xs font-semibold text-neutral-900">
                        More
                    </span>

                    <span className="text-[11px] text-neutral-400">
                        Members
                    </span>
                </div>
            )}
        </section>
    );
}