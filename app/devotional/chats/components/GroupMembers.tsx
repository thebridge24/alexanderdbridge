"use client";

import Avatar from "./Avatar";
import Identity from "./Identity";
import { LuPlus } from "react-icons/lu";
import type { GroupMembersProps } from "../types/props";

export default function GroupMembers({
    onAdd,
    members,
    onToggle,
    currentUser,
    selectedIds,
}: GroupMembersProps) {
    const selectedMembers = members?.filter((member) =>
        selectedIds.includes(member.id));

    const visibleMembers = selectedMembers?.slice(0, 5);
    const remaining = selectedMembers
        ? selectedMembers.length - (visibleMembers?.length ?? 0)
        : 0;

    return (
        <section className="flex items-start gap-4 overflow-x-auto pb-1 no-scrollbar">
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
                <Avatar
                    src={currentUser?.avatar}
                    alt="Your profile picture"
                    name={currentUser?.name ?? "You"}
                    className="ring-2 ring-[#800020] ring-offset-2 ring-offset-neutral-950"
                />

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
                    <Avatar
                        name={member.name}
                        src={member.avatar}
                        alt={`${member.name}'s avatar`}
                        className="ring-2 ring-[#800020] ring-offset-2 ring-offset-neutral-950"
                    />

                    <Identity
                        name={member.name}
                        verificationTier={member.verificationTier}
                        textClass="mt-2 text-xs max-w-14 font-semibold"
                    />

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
