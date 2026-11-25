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
                fixed bottom-20 right-6 grid size-14 shadow-xl place-items-center
                hover:bg-red-900 bg-[#800020] text-white shadow-black/30
                transition-colors rounded-full cursor-pointer z-40
                ${className}
            `}
        >
            <Icon size={24} />
        </motion.button>
    );
}
