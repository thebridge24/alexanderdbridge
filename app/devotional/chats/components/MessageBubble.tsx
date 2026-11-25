import Avatar from "./Avatar";
import { formatTime } from "../utils";
import { motion } from "framer-motion";
import { BsCheck2, BsCheck2All } from "react-icons/bs";
import type { MessageBubbleProps } from "../types/props";
import { VerifiedBadge } from "@/app/components/VerifiedBadge";

export default function MessageBubble({ message, isGroup }: MessageBubbleProps) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className={`
                relative z-10 flex w-fit max-w-[82%] min-w-0 flex-col rounded-2xl px-3 py-2 
                ${message.isMine ? "ml-auto bg-[#800020] text-white rounded-br-sm"
                    : "mr-auto bg-neutral-900 text-neutral-200 rounded-bl-sm"}
            `}
        >
            <p className="text-sm leading-snug whitespace-pre-wrap wrap-break-word">
                {message.content}
            </p>

            <div className="mt-0.5 flex items-center gap-1">
                {isGroup && !message.isMine && (
                    <>
                        {message.avatar ? (
                            <Avatar alt="" size={22} src={message.avatar} />
                        ) : (
                            <span className="grid size-5.5 shrink-0 place-items-center rounded-full bg-neutral-800 text-[9px] font-bold text-neutral-300">
                                {message.sender.charAt(0).toUpperCase()}
                            </span>
                        )}
                        <span className="text-[10px] font-bold text-neutral-400">
                            {message.sender}
                        </span>
                        {message.verificationTier && (
                            <VerifiedBadge
                                size="xs"
                                className="p-0"
                                name={message.sender}
                                tier={message.verificationTier}
                            />
                        )}
                    </>
                )}
                <time className={`ml-auto text-[10px] ${message.isMine ? "text-red-200" : "text-neutral-500"}`}>
                    {formatTime(message.timestamp)}
                </time>
                {message.isMine &&
                    (message.avatar ? (
                        <BsCheck2 className="shrink-0 text-red-200" />
                    ) : (
                        <BsCheck2All className="shrink-0 text-white" />
                    ))}
            </div>
        </motion.div>
    );
}
