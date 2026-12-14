import Avatar from "./Avatar";
import Identity from "./Identity";
import { formatTime } from "../utils";
import { motion } from "framer-motion";
import type { ChatTileProps } from "../types/props";
import { tileItemVariants } from "../types/animations";
import { BsPeople, BsCheck2, BsCheck2All } from "react-icons/bs";

export default function ChatTile(chat: ChatTileProps) {
    const lastMessageSender = chat.groupName && chat.isLastMessageMine
        ? "You"
        : chat.groupName && chat.sender
            ? chat.sender.split(" ")[0]
            : null;

    return (
        <motion.li variants={tileItemVariants} className="relative">
            <button
                type="button"
                onClick={chat.onSelect}
                aria-label={`Open ${chat.groupName ?? chat.sender} conversation`}
                className="flex cursor-pointer w-full items-center gap-3 p-3 text-left hover:bg-neutral-900/50 transition-colors"
            >
                {chat.groupName && !chat.avatar ? (
                    <div className="grid size-12 shrink-0 place-items-center rounded-full border border-neutral-800 bg-neutral-900">
                        <BsPeople className="text-neutral-400" />
                    </div>
                ) : (
                    <Avatar
                        src={chat.avatar}
                        name={chat.groupName ?? chat.sender}
                        alt={chat.groupName ? `${chat.groupName} avatar` : `${chat.sender}'s avatar`}
                    />
                )}

                <div className="flex-1 min-w-0 flex flex-col">
                    <div className="flex items-center justify-between gap-2 min-w-0">
                        <Identity
                            name={chat.groupName ?? chat.sender}
                            textClass="text-xs font-bold leading-snug"
                            verificationTier={
                                chat.groupName
                                    ? undefined
                                    : chat.verificationTier
                            }
                        />

                        <time className="shrink-0 text-xs text-neutral-500 whitespace-nowrap">
                            {formatTime(chat.timestamp)}
                        </time>
                    </div>

                    <div className="flex items-center justify-between gap-2 min-w-0">
                        <p className="flex-1 text-neutral-500 min-w-0 overflow-hidden truncate text-[11px] font-mono">
                            {lastMessageSender && (
                                <span className="font-bold">{lastMessageSender}: </span>
                            )}
                            {chat.message}
                        </p>

                        {chat.unread > 0 ? (
                            <span className="shrink-0 size-5 rounded-full grid place-items-center text-xs bg-[#800020]">
                                {chat.unread}
                            </span>
                        ) : chat.isLastMessageMine ? (
                            chat.isRead ? (
                                <BsCheck2All className="shrink-0 text-sky-400" />
                            ) : (
                                <BsCheck2 className="shrink-0 text-neutral-500" />
                            )
                        ) : null}
                    </div>
                </div>
            </button>
        </motion.li>
    );
}
