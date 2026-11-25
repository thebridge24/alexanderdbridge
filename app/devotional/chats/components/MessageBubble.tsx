"use client";

import Avatar from "./Avatar";
import { formatTime } from "../utils";
import { motion } from "framer-motion";
import { BsCheck2All } from "react-icons/bs";
import type { MessageBubbleProps } from "../types/props";
import { VerifiedBadge } from "@/app/components/VerifiedBadge";

export default function MessageBubble({ message, isGroup }: MessageBubbleProps) {
    const showSender = isGroup && !message.isMine;

    return (
        <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className={`
                relative z-10 flex w-fit max-w-[82%] min-w-0 flex-col rounded-2xl px-3 py-1.5 
                ${message.isMine ? "ml-auto bg-[#800020] text-white rounded-br-sm"
                    : "mr-auto bg-neutral-900 text-neutral-200 rounded-bl-sm"}
            `}
        >
            <p className="text-sm leading-snug whitespace-pre-wrap wrap-break-word">
                {message.content}

                {!showSender && (
                    <span
                        aria-hidden="true"
                        className={`inline-block h-px align-baseline ${message.isMine ? "w-16" : "w-12"}`}
                    />
                )}
            </p>

            {showSender && (
                <div className="flex min-w-0 items-center gap-1 pr-14 py-1.5">
                    {message.avatar ? (
                        <Avatar alt="" size={24} src={message.avatar} />
                    ) : (
                        <span className="grid size-5 shrink-0 place-items-center rounded-full bg-neutral-800 text-[9px] font-bold text-neutral-300">
                            {message.sender.charAt(0).toUpperCase()}
                        </span>
                    )}

                    <span className="truncate text-[11px] font-bold text-neutral-400">
                        {message.sender}
                    </span>

                    {message.verificationTier && (
                        <VerifiedBadge
                            size="xs"
                            name={message.sender}
                            className="shrink-0 p-0"
                            tier={message.verificationTier}
                        />
                    )}
                </div>
            )}

            <div
                className={`
                    absolute bottom-1 right-3 flex items-center gap-1 text-[10px] leading-none
                    ${message.isMine ? "text-red-200" : "text-neutral-500"}
                `}
            >
                <time>{formatTime(message.timestamp)}</time>

                {message.isMine && <BsCheck2All size={13} />}
            </div>
        </motion.div>
    );
}
