"use client";

import { useEffect, useRef, useState } from "react";
import type { ChatRoomAction } from "../types/types";
import type { ChatActionProps } from "../types/props";
import { AnimatePresence, motion } from "framer-motion";
import { LuBan, LuFlag, LuLogOut, LuTrash2, LuEllipsisVertical } from "react-icons/lu";

const actionDetails: Record<
    ChatRoomAction,
    { title: string; description: string; confirmLabel: string }
> = {
    report: {
        title: "Report conversation?",
        description:
            "This demo will record your report locally. It will not be sent to a moderation team.",
        confirmLabel: "Report",
    },
    block: {
        title: "Block this person?",
        description: "They will be hidden from this chat list for this demo.",
        confirmLabel: "Block",
    },
    delete: {
        title: "Delete this chat?",
        description:
            "This conversation will be hidden from your chat list for this demo.",
        confirmLabel: "Delete chat",
    },
    leave: {
        title: "Leave this group?",
        description: "This group will be hidden from your group list for this demo.",
        confirmLabel: "Leave group",
    },
};

export default function ChatAction({ isGroup, onAction }: ChatActionProps) {
    const [notice, setNotice] = useState("");
    const [isOpen, setIsOpen] = useState(false);
    const rootRef = useRef<HTMLDivElement>(null);
    const [hasReported, setHasReported] = useState(false);
    const [pendingAction, setPendingAction] = useState<ChatRoomAction | null>(null);

    useEffect(() => {
        if (!isOpen) return;

        const handlePointerDown = (event: PointerEvent) => {
            if (!rootRef.current?.contains(event.target as Node)) setIsOpen(false);
        };
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                event.preventDefault();
                event.stopPropagation();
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

    useEffect(() => {
        if (!notice) return;
        const timer = window.setTimeout(() => setNotice(""), 3500);
        return () => window.clearTimeout(timer);
    }, [notice]);

    const actions: {
        id: ChatRoomAction;
        label: string;
        Icon: typeof LuFlag;
        destructive?: boolean;
    }[] = [
            {
                id: "report",
                label: hasReported ? "Reported (demo)" : isGroup ? "Report group" : "Report",
                Icon: LuFlag,
            },
            ...(isGroup
                ? [
                    {
                        id: "leave" as const,
                        label: "Leave group",
                        Icon: LuLogOut,
                        destructive: true,
                    },
                ]
                : [
                    {
                        id: "block" as const,
                        label: "Block user",
                        Icon: LuBan,
                        destructive: true,
                    },
                ]),
            { id: "delete", label: "Delete chat", Icon: LuTrash2, destructive: true },
        ];

    const confirmAction = () => {
        if (!pendingAction) return;

        onAction(pendingAction);
        if (pendingAction === "report") {
            setHasReported(true);
            setNotice("Report marked in this demo only; it has not been sent.");
        }
        setPendingAction(null);
    };

    return (
        <div ref={rootRef} className="relative shrink-0">
            <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={isOpen}
                aria-label="Conversation options"
                onClick={() => setIsOpen((open) => !open)}
                className="grid size-9 cursor-pointer place-items-center rounded-full text-neutral-300 hover:bg-neutral-900 hover:text-white transition-colors"
            >
                <LuEllipsisVertical size={19} />
            </button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        role="menu"
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -4, scale: 0.97 }}
                        initial={{ opacity: 0, y: -4, scale: 0.97 }}
                        className="absolute right-0 top-full z-50 mt-3 min-w-48 overflow-hidden rounded-xl border border-neutral-800 bg-neutral-950 py-1 shadow-xl"
                    >
                        {actions.map(({ id, label, Icon, destructive }) => (
                            <button
                                key={id}
                                type="button"
                                role="menuitem"
                                onClick={() => {
                                    setIsOpen(false);
                                    setPendingAction(id);
                                }}
                                className={`flex w-full items-center gap-3 px-4 py-3 text-left text-xs transition-colors cursor-pointer hover:bg-neutral-900 ${destructive ? "text-red-400" : "text-neutral-200"
                                    }`}
                            >
                                <Icon size={15} />
                                {label}
                            </button>
                        ))}
                    </motion.div>
                )}
            </AnimatePresence>

            {notice && (
                <p
                    role="status"
                    className="absolute right-0 top-full z-40 mt-2 w-64 rounded-xl border border-neutral-800 bg-neutral-950 p-3 text-[11px] text-neutral-300 shadow-xl"
                >
                    {notice}
                </p>
            )}

            <AnimatePresence>
                {pendingAction && (
                    <motion.div
                        aria-modal="true"
                        role="alertdialog"
                        exit={{ opacity: 0 }}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        aria-labelledby="chat-action-title"
                        aria-describedby="chat-action-description"
                        className="fixed inset-0 z-100000 grid h-dvh place-items-center bg-black/80 p-5 backdrop-blur-sm"
                    >
                        <motion.div
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 8, scale: 0.98 }}
                            initial={{ opacity: 0, y: 8, scale: 0.98 }}
                            className="w-full max-w-sm rounded-2xl border border-neutral-800 bg-neutral-950 p-5 shadow-2xl"
                        >
                            <h2
                                id="chat-action-title"
                                className="text-sm font-bold text-white"
                            >
                                {actionDetails[pendingAction].title}
                            </h2>
                            <p
                                id="chat-action-description"
                                className="mt-2 text-xs leading-relaxed text-neutral-400"
                            >
                                {actionDetails[pendingAction].description}
                            </p>
                            <div className="mt-5 flex justify-end gap-2">
                                <button
                                    type="button"
                                    onClick={() => setPendingAction(null)}
                                    className="cursor-pointer rounded-full px-4 py-2 text-xs text-neutral-300 hover:bg-neutral-900"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    onClick={confirmAction}
                                    className="cursor-pointer rounded-full bg-[#800020] px-4 py-2 text-xs font-bold text-white hover:bg-red-900"
                                >
                                    {actionDetails[pendingAction].confirmLabel}
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
