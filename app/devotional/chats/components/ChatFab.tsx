"use client";

import { useRef, useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { LuPlus, LuUsers, LuMessageCircle } from "react-icons/lu";

import type { ChatFabProps } from "../types/props";
import type { ChatFabAction } from "../types/types";

export default function ChatFab({ onAction, className = "" }: ChatFabProps) {
    const [isOpen, setIsOpen] = useState(false);
    const rootRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!isOpen) return;

        const handlePointerDown = (event: PointerEvent) => {
            if (!rootRef.current?.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                setIsOpen(false);
            }
        };

        document.addEventListener("pointerdown", handlePointerDown);
        document.addEventListener("keydown", handleKeyDown);

        return () => {
            document.removeEventListener("pointerdown", handlePointerDown);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [isOpen]);

    const actions: {
        id: ChatFabAction;
        label: string;
        Icon: typeof LuMessageCircle;
    }[] = [
            {
                id: "new-chat",
                label: "New Chat",
                Icon: LuMessageCircle,
            },
            {
                id: "new-group",
                label: "New Group",
                Icon: LuUsers,
            },
        ];

    const handleAction = (action: ChatFabAction) => {
        setIsOpen(false);
        onAction(action);
    };

    return (
        <div
            ref={rootRef}
            className={`fixed bottom-20 right-6 z-40 flex flex-col items-end gap-3 ${className}`}
        >
            {/* Action Buttons */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 12 }}
                        transition={{ duration: 0.18 }}
                        className="flex flex-col items-end gap-3"
                    >
                        {actions.map(({ id, label, Icon }, index) => (
                            <motion.button
                                key={id}
                                type="button"
                                initial={{ opacity: 0, y: 10, scale: 0.9 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: 8, scale: 0.9 }}
                                transition={{
                                    duration: 0.18,
                                    delay: index * 0.04,
                                }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => handleAction(id)}
                                className="flex items-center gap-3"
                            >
                                <span className="rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2 text-xs font-medium text-white shadow-xl">
                                    {label}
                                </span>

                                <span className="grid size-11 place-items-center rounded-full border border-neutral-800 bg-neutral-950 text-white shadow-xl transition-colors hover:bg-neutral-800">
                                    <Icon size={19} />
                                </span>
                            </motion.button>
                        ))}
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Main Floating Button */}
            <motion.button
                type="button"
                aria-label={isOpen ? "Close chat actions" : "Open chat actions"}
                aria-expanded={isOpen}
                onClick={() => setIsOpen((open) => !open)}
                whileTap={{ scale: 0.9 }}
                className="grid size-14 place-items-center rounded-full bg-[#800020] text-white shadow-xl shadow-black/30 transition-colors hover:bg-red-900"
            >
                <motion.div
                    animate={{ rotate: isOpen ? 45 : 0 }}
                    transition={{ duration: 0.2 }}
                >
                    <LuPlus size={26} />
                </motion.div>
            </motion.button>
        </div>
    );
}
