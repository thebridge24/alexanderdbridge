"use client";

import Avatar from "./Avatar";
import { LuPlus, LuUserRound } from "react-icons/lu";
import type { GroupMembersProps } from "../types/props";

export default function GroupMembers({
    onAdd,
    members,
    onToggle,
    selectedIds,
}: GroupMembersProps) {
    const selectedMembers = members?.filter((member) =>
        selectedIds.includes(member.id));

    const visibleMembers = selectedMembers?.slice(0, 5);
    const remaining = selectedMembers
        ? selectedMembers.length - (visibleMembers?.length ?? 0)
        : 0;

    return (
        <section className="flex items-start gap-5 overflow-x-auto pb-1 no-scrollbar">
            <button
                type="button"
                onClick={onAdd}
                className="flex cursor-pointer shrink-0 flex-col items-center text-center"
            >
                <span className="flex size-12 items-center justify-center rounded-full border border-neutral-800 bg-neutral-900 text-neutral-200 transition-colors hover:bg-neutral-800">
                    <LuPlus size={20} />
                </span>

                <span className="mt-2 text-xs font-semibold">
                    Add
                </span>

                <span className="text-[11px] text-neutral-400">
                    Member
                </span>
            </button>

            <div className="flex shrink-0 flex-col items-center text-center">
                <span
                    aria-hidden="true"
                    className="grid size-12 place-items-center rounded-full bg-neutral-800 text-sm font-bold text-neutral-300"
                >
                    <LuUserRound size={20} />
                </span>

                <span className="mt-2 text-xs font-semibold">You</span>

                <span className="text-[11px] text-neutral-400">Admin</span>
            </div>

            {visibleMembers?.map((member) => (
                <button
                    type="button"
                    key={member.id}
                    onClick={() => onToggle(member.id)}
                    className="flex cursor-pointer shrink-0 flex-col items-center text-center"
                >
                    {member.avatar ? (
                        <Avatar
                            alt={member.name}
                            className="ring-2 ring-[#800020] ring-offset-2 ring-offset-neutral-950"
                            src={member.avatar}
                        />
                    ) : (
                        <span className="grid size-12 place-items-center rounded-full bg-neutral-800 text-sm font-bold text-white ring-2 ring-[#800020] ring-offset-2 ring-offset-neutral-950">
                            {member.name.charAt(0).toUpperCase()}
                        </span>
                    )}

                    <span className="mt-2 max-w-16 truncate text-xs font-semibold">
                        {member.name}
                    </span>

                    <span className="text-[11px] text-neutral-400">
                        Member
                    </span>
                </button>
            ))}

            {remaining > 0 && (
                <div className="flex shrink-0 flex-col items-center text-center">
                    <div className="grid size-12 place-items-center rounded-full border border-neutral-800 bg-neutral-900 text-sm font-semibold text-neutral-300">
                        +{remaining}
                    </div>

                    <span className="mt-2 text-xs font-semibold text-neutral-100">More</span>

                    <span className="text-[11px] text-neutral-500">Members</span>
                </div>
            )}
        </section>
    );
}
