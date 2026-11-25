"use client";

import { motion } from "framer-motion";
import type { ChatFabProps } from "../types/props";
import { TbUsersPlus, TbMessageCirclePlus } from "react-icons/tb";

export default function ChatFab({
    type,
    onAction,
    className = "",
}: ChatFabProps) {
    const isGroup = type === "group";
    const Icon = isGroup ? TbUsersPlus : TbMessageCirclePlus;

    return (
        <motion.button
            type="button"
            whileTap={{ scale: 0.9 }}
            onClick={() => onAction(type)}
            title={isGroup ? "New Group" : "New Chat"}
            aria-label={isGroup ? "Create new group" : "Start new chat"}
            className={`
                fixed bottom-20 right-6 z-40 grid size-14 place-items-center
                transition-colors hover:bg-primary/90 cursor-pointer
                rounded-full bg-primary shadow-xl shadow-black/30
                ${className}
            `}
        >
            <span className="bg-white rounded-full size-7 grid place-items-center text-primary">
                <Icon />
            </span>
        </motion.button>
    );
}
