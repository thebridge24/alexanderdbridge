"use client";

import { motion } from "framer-motion";
import { LuCheck } from "react-icons/lu";

import Avatar from "./Avatar";
import { VerifiedBadge } from "@/app/components/VerifiedBadge";

import type { Person } from "../types/types";
import { tileItemVariants } from "../types/animations";
import type { PersonOptionProps } from "../types/props";

export default function PersonOption<T extends Person>({
    person,
    onClick,
    selected,
}: PersonOptionProps<T>) {
    return (
        <motion.button
            type="button"
            onClick={onClick}
            variants={tileItemVariants}
            className="flex w-full cursor-pointer items-center gap-3 px-2 py-3 text-left transition-colors hover:bg-neutral-900/50"
        >
            <Avatar
                size={44}
                name={person.name}
                src={person.avatar}
                alt={`${person.name}'s avatar`}
            />

            <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1">
                    <span className="truncate text-sm font-medium text-white">
                        {person.name}
                    </span>

                    {person.verificationTier && (
                        <VerifiedBadge
                            name={person.name}
                            tier={person.verificationTier}
                        />
                    )}
                </div>

                {"isMutual" in person &&
                    typeof person.isMutual === "boolean" && (
                        <span
                            className={`text-xs ${person.isMutual
                                ? "text-neutral-500"
                                : "text-rose-400"
                                }`}
                        >
                            {person.isMutual ? "Friend" : "Message request"}
                        </span>
                    )}
            </div>

            <span
                className={`flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors ${selected
                    ? "border-[#800020] bg-[#800020] text-white"
                    : "border-neutral-300 text-transparent"
                    }`}
            >
                <LuCheck size={14} />
            </span>
        </motion.button>
    );
}
