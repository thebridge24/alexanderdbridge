import Link from "next/link";
import Avatar from "./Avatar";
import { ChatTileProps } from "../types/ui";
import { BsCheck2, BsCheck2All } from "react-icons/bs";

export default function ChatTile(chat: ChatTileProps) {
    return (
        <li className="relative">
            <Link
                href={chat.groupName
                    ? `/devotional/chats/groups/${chat.id}`
                    : `/devotional/chats/direct/${chat.id}`}
                className="flex items-center gap-2 p-3 hover:bg-neutral-900/50 transition-colors"
            >
                <Avatar
                    src={chat.avatar}
                    alt={chat.groupName ? `${chat.groupName} avatar` : `${chat.sender}'s avatar`}
                />

                <div className="flex-1 min-w-0 flex flex-col">
                    {/* First row: Name and timestamp */}
                    <div className="flex items-center justify-between gap-2 min-w-0">
                        <h3 className="text-xs font-bold leading-snug truncate max-w-36">
                            {chat.groupName ?? chat.sender}
                        </h3>
                        <time className="shrink-0 text-xs text-neutral-500 whitespace-nowrap">11:50 AM</time>
                    </div>

                    {/* Second row: Message and status */}
                    <div className="flex items-center justify-between gap-2 min-w-0">
                        <p className="flex-1 text-neutral-500 min-w-0 overflow-hidden truncate text-[11px] font-mono">
                            {chat.groupName && (
                                <span className="font-bold">{chat.sender.split(" ")[0]}: </span>
                            )}
                            {chat.message}
                        </p>

                        {chat.unread > 0 ? (
                            <span className="shrink-0 size-5 rounded-full grid place-items-center text-xs bg-[#ff0000]">
                                {chat.unread}
                            </span>
                        ) : chat.isRead ? (
                            <BsCheck2 className="shrink-0 text-neutral-500" />
                        ) :
                            <BsCheck2All className="shrink-0 text-green-500" />
                        }
                    </div>
                </div>
            </Link>
        </li>
    );
}
