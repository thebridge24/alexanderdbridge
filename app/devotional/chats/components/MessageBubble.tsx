"use client";

import Avatar from "./Avatar";
import Identity from "./Identity";
import { formatTime } from "../utils";
import { motion } from "framer-motion";
import Preloader from "@/app/components/ui/Preloader";
import { BsCheck2, BsCheck2All } from "react-icons/bs";
import type { MessageBubbleProps } from "../types/props";
import { messageBubbleVariants } from "../types/animations";

export default function MessageBubble({
    message,
    isGroup,
    isGrouped,
}: MessageBubbleProps) {
    const showSender = isGroup && !message.isMine;

    return (
        <motion.div
            initial="hidden"
            animate="visible"
            variants={messageBubbleVariants}
            className={`
                relative z-10 flex w-fit max-w-[82%] min-w-0 flex-col rounded-2xl px-3 py-1.5 
                ${isGrouped ? "-mt-3" : ""}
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
                    <Avatar size={24} alt={message.sender} src={message.avatar} name={message.sender} />

                    <Identity
                        badgeSize="xs"
                        badgeClass="p-0"
                        name={message.sender}
                        textClass="text-[11px] text-neutral-400"
                        verificationTier={message.verificationTier}
                    />
                </div>
            )}

            <div
                className={`
                    absolute bottom-1 right-2 flex items-center gap-1 text-[10px] leading-none
                    ${message.isMine ? "text-red-200" : "text-neutral-500"}
                `}
            >
                <time>{formatTime(message.timestamp)}</time>

                {message.isMine && (message.deliveryStatus === "sending" ? (
                    <Preloader size="xs" />
                ) : message.deliveryStatus === "read" ? (
                    <BsCheck2All size={14} className="text-sky-400" />
                ) : (
                    <BsCheck2 size={14} />
                ))}
            </div>
        </motion.div>
    );
}
